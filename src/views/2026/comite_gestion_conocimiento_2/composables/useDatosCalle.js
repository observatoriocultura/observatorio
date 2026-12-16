import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

export function summarizeDatosCalle(data) {
  if (data?.anio !== 2026 || !Array.isArray(data.eventos) || !Array.isArray(data.fotos))
    throw new Error('Formato de Datos a la Calle no válido')
  const ids = new Set()
  const events = data.eventos.map((event) => {
    if (event.anio !== data.anio || ids.has(event.id) || !Array.isArray(event.preguntas))
      throw new Error('Evento no válido')
    ids.add(event.id)
    const questionIds = new Set()
    const questions = event.preguntas.map((question) => {
      if (questionIds.has(question.id) || !Array.isArray(question.opciones))
        throw new Error('Pregunta no válida')
      questionIds.add(question.id)
      for (const option of question.opciones) {
        if (
          option.cantidad !== null &&
          (!Number.isSafeInteger(option.cantidad) || option.cantidad < 0)
        )
          throw new Error('Cantidad no válida')
      }
      const measured = question.opciones.some((option) => option.cantidad !== null)
      return {
        ...question,
        measured,
        partial: measured && question.opciones.some((option) => option.cantidad === null),
        total: measured
          ? question.opciones.reduce((sum, option) => sum + (option.cantidad ?? 0), 0)
          : null,
      }
    })
    const measuredQuestions = questions.filter((question) => question.measured)
    return {
      ...event,
      questions,
      measuredQuestions: measuredQuestions.length,
      pending: questions.length - measuredQuestions.length,
      total: measuredQuestions.length
        ? measuredQuestions.reduce((sum, question) => sum + question.total, 0)
        : null,
    }
  })
  const measuredEvents = events
    .filter((event) => event.total !== null)
    .sort((a, b) => b.total - a.total)
  const measuredQuestions = measuredEvents.flatMap((event) =>
    event.questions.filter((q) => q.measured),
  )
  return {
    events,
    measuredEvents,
    questions: new Set(measuredQuestions.map((question) => question.id)).size,
    applications: measuredQuestions.length,
    responses: measuredEvents.reduce((sum, event) => sum + event.total, 0),
    pending: events.reduce((sum, event) => sum + event.pending, 0),
    conversations: events.find((event) => event.nombre === 'Conversaciones no convencionales'),
  }
}

export function useDatosCalle() {
  const dataUrl =
    import.meta.env.BASE_URL +
    'content/2026/comite_gestion_conocimiento_2/data/datos_a_la_calle.json'
  const data = ref(null)
  const loading = ref(true)
  const error = ref('')
  let controller
  async function load() {
    controller?.abort()
    const request = new AbortController()
    controller = request
    loading.value = true
    error.value = ''
    try {
      const response = await fetch(dataUrl, { signal: request.signal })
      if (!response.ok) throw new Error('No se pudo cargar el archivo')
      const payload = await response.json()
      summarizeDatosCalle(payload)
      data.value = payload
    } catch (loadError) {
      if (loadError.name !== 'AbortError')
        error.value = 'No se pudo cargar la información de Datos a la Calle.'
    } finally {
      if (controller === request) loading.value = false
    }
  }
  const summary = computed(() => (data.value ? summarizeDatosCalle(data.value) : null))
  onMounted(load)
  onBeforeUnmount(() => controller?.abort())
  return { data, summary, loading, error, load }
}

export const number = (value) => new Intl.NumberFormat('es-CO').format(value)
export const photoUrl = (photo) =>
  import.meta.env.BASE_URL +
  'content/divulgacion/datos-a-la-calle/demo/' +
  encodeURIComponent(photo.archivo)
