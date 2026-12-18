import { fetchGoogleSheetCsv } from '../../../utils/googleSheets.js'

export const REGISTRO_URL =
  'https://docs.google.com/spreadsheets/d/1w9WxJZZiv_udEYXNacoKsks-LVZvXVCG4yY0Sv97uIU/edit'
const fileId = '1w9WxJZZiv_udEYXNacoKsks-LVZvXVCG4yY0Sv97uIU'
const clean = (value) => String(value ?? '').trim()
const normalized = (value) =>
  clean(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

function indexById(rows) {
  const map = new Map()
  for (const row of rows) {
    const id = clean(row.id)
    if (!id || map.has(id)) throw new Error('Identificador vacío o repetido en el registro.')
    map.set(id, row)
  }
  return map
}

export function summarizeAlcance(eventRows, questionRows, answerRows) {
  const events = indexById(eventRows)
  // Read the measure by header: its spreadsheet column can move when columns are inserted.
  const participationYears = ['2025', '2026']
  const participationsByYear = Object.fromEntries(participationYears.map((year) => [year, null]))
  for (const event of events.values()) {
    const year = clean(event['año'])
    const raw = clean(event.cantidad_participaciones)
    if (!participationYears.includes(year) || raw === '') continue
    const count = Number(raw)
    if (!/^\d+$/.test(raw) || !Number.isSafeInteger(count)) {
      throw new Error('Hay una cantidad de participaciones no válida.')
    }
    participationsByYear[year] = (participationsByYear[year] ?? 0) + count
  }
  const participationCounts = Object.values(participationsByYear).filter((count) => count !== null)
  const questions = indexById(questionRows)
  const pairs = new Set()
  const joined = new Map()
  for (const row of answerRows) {
    const eventId = clean(row.evento_id)
    const questionId = clean(row.pregunta_id)
    const event = events.get(eventId)
    const question = questions.get(questionId)
    if (!event || !question)
      throw new Error('Una respuesta no corresponde a un evento o pregunta del registro.')
    // Exclude inactive questions before any public metric or detail is constructed.
    if (normalized(question.activa) !== 'si') continue
    const pair = `${eventId}:${questionId}`
    if (pairs.has(pair)) throw new Error('Hay una combinación de evento y pregunta repetida.')
    pairs.add(pair)
    const options = Object.keys(question)
      .filter((key) => /^opcion_\d+$/.test(key) && clean(question[key]))
      .sort((a, b) => Number(a.split('_')[1]) - Number(b.split('_')[1]))
      .map((key) => {
        const raw = clean(row[key])
        const count = raw === '' ? null : Number(raw)
        if (count !== null && (!/^\d+$/.test(raw) || !Number.isSafeInteger(count))) {
          throw new Error('Hay una cantidad de respuestas no válida.')
        }
        return { key, label: clean(question[key]), count }
      })
    if (
      Object.keys(row).some(
        (key) => /^opcion_\d+$/.test(key) && clean(row[key]) && !clean(question[key]),
      )
    ) {
      throw new Error('Hay cantidades sin una opción definida.')
    }
    const measured = options.some(({ count }) => count !== null)
    const total = measured ? options.reduce((sum, { count }) => sum + (count ?? 0), 0) : null
    if (!joined.has(eventId))
      joined.set(eventId, {
        id: eventId,
        name: clean(event.nombre_evento),
        year: clean(event['año']),
        start: clean(event.fecha_inicio),
        end: clean(event.fecha_fin),
        questions: [],
      })
    joined.get(eventId).questions.push({
      id: questionId,
      key: clean(question.clave_pregunta),
      title: clean(question.pregunta),
      options,
      total,
      measured,
      hasMissing: options.some(({ count }) => count === null),
    })
  }
  const dateKey = (date) =>
    date
      .split('/')
      .reverse()
      .map((part) => part.padStart(2, '0'))
      .join('')
  const allEvents = [...joined.values()]
    .map((event) => ({
      ...event,
      measuredQuestions: event.questions.filter((q) => q.measured).length,
      total: event.questions.some((q) => q.measured)
        ? event.questions.reduce((sum, q) => sum + (q.total ?? 0), 0)
        : null,
    }))
    .sort((a, b) => dateKey(a.start).localeCompare(dateKey(b.start)))
  const measuredEvents = allEvents.filter((event) => event.total !== null)
  const measuredQuestions = allEvents.flatMap((event) => event.questions.filter((q) => q.measured))
  const years = [...new Set(measuredEvents.map((event) => event.year).filter(Boolean))].sort()
  const repeated = new Map()
  for (const q of measuredQuestions) {
    const entry = repeated.get(q.id) ?? { title: q.title, key: q.key, applications: 0 }
    entry.applications++
    repeated.set(q.id, entry)
  }
  return {
    recordedParticipations: participationCounts.length
      ? participationCounts.reduce((sum, count) => sum + count, 0)
      : null,
    participationsByYear,
    participationYears,
    events: allEvents,
    measuredEvents: measuredEvents.length,
    questions: new Set(measuredQuestions.map((q) => q.id)).size,
    applications: measuredQuestions.length,
    responses: measuredEvents.reduce((sum, event) => sum + event.total, 0),
    pending: allEvents.reduce(
      (sum, event) => sum + event.questions.filter((q) => !q.measured).length,
      0,
    ),
    years,
    recurringQuestion:
      [...repeated.values()].sort((a, b) => b.applications - a.applications)[0] ?? null,
  }
}

export async function loadAlcance() {
  const tables = await Promise.all([
    fetchGoogleSheetCsv({
      fileId,
      gid: '718213626',
      requiredHeaders: [
        'id',
        'nombre_evento',
        'fecha_inicio',
        'fecha_fin',
        'año',
        'cantidad_participaciones',
      ],
    }),
    fetchGoogleSheetCsv({
      fileId,
      gid: '383325481',
      requiredHeaders: ['id', 'clave_pregunta', 'pregunta', 'activa', 'opcion_1'],
    }),
    fetchGoogleSheetCsv({
      fileId,
      gid: '837435957',
      requiredHeaders: ['evento_id', 'pregunta_id', 'opcion_1'],
    }),
  ])
  return summarizeAlcance(...tables)
}
