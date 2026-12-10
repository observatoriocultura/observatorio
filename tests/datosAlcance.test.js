import assert from 'node:assert/strict'
import test from 'node:test'
import { summarizeAlcance } from '../src/views/divulgacion/datos_a_la_calle/datosAlcance.js'

const events = [
  { id: '1', nombre_evento: 'Encuentro A', año: '2026', fecha_inicio: '10/07/2026' },
  { id: '2', nombre_evento: 'Encuentro B', año: '2026', fecha_inicio: '2/08/2026' },
  { id: '3', nombre_evento: 'Solo catálogo', año: '2025' },
]
const questions = [
  {
    id: '1',
    clave_pregunta: 'activa',
    pregunta: '¿Participas?',
    activa: ' Sí ',
    opcion_2: 'No',
    opcion_1: 'Sí',
  },
  { id: '2', clave_pregunta: 'horas', pregunta: 'Horas', activa: 'No', opcion_1: 'Horas' },
]

test('excluye preguntas inactivas de indicadores, relatos y detalle', () => {
  const result = summarizeAlcance(events, questions, [
    { evento_id: '1', pregunta_id: '1', opcion_1: '10', opcion_2: '5' },
    { evento_id: '2', pregunta_id: '2', opcion_1: '900' },
  ])
  assert.equal(result.responses, 15)
  assert.equal(result.measuredEvents, 1)
  assert.equal(result.questions, 1)
  assert.equal(result.applications, 1)
  assert.deepEqual(
    result.events.map((e) => e.id),
    ['1'],
  )
  assert.equal(result.recurringQuestion.title, '¿Participas?')
})

test('distingue un cero medido de un dato faltante y conserva las opciones por nombre', () => {
  const result = summarizeAlcance(events, questions, [
    { evento_id: '1', pregunta_id: '1', opcion_1: '0', opcion_2: '' },
    { evento_id: '2', pregunta_id: '1', opcion_1: '', opcion_2: '' },
  ])
  assert.equal(result.measuredEvents, 1)
  assert.equal(result.responses, 0)
  assert.equal(result.pending, 1)
  assert.equal(result.events[1].total, null)
  assert.deepEqual(
    result.events[0].questions[0].options.map((o) => [o.label, o.count]),
    [
      ['Sí', 0],
      ['No', null],
    ],
  )
  assert.equal(result.events[0].questions[0].hasMissing, true)
})

test('cuenta una pregunta repetida una vez y dos aplicaciones sin sumar el catálogo', () => {
  const result = summarizeAlcance(events, questions, [
    { evento_id: '2', pregunta_id: '1', opcion_1: '39', opcion_2: '10' },
    { evento_id: '1', pregunta_id: '1', opcion_1: '2', opcion_2: '3' },
  ])
  assert.equal(result.responses, 54)
  assert.equal(result.questions, 1)
  assert.equal(result.applications, 2)
  assert.equal(result.recurringQuestion.applications, 2)
  assert.deepEqual(
    result.events.map((e) => e.id),
    ['1', '2'],
  )
})

test('impide publicar sumas duplicadas, referencias rotas y cantidades inválidas', () => {
  const row = { evento_id: '1', pregunta_id: '1', opcion_1: '5' }
  assert.throws(() => summarizeAlcance(events, questions, [row, row]), /repetida/)
  assert.throws(
    () => summarizeAlcance(events, questions, [{ ...row, evento_id: '99' }]),
    /no corresponde/,
  )
  for (const value of ['-1', '2.5', 'texto']) {
    assert.throws(
      () => summarizeAlcance(events, questions, [{ ...row, opcion_1: value }]),
      /no válida/,
    )
  }
  assert.throws(
    () => summarizeAlcance(events, questions, [{ ...row, opcion_3: '9' }]),
    /sin una opción/,
  )
  assert.throws(() => summarizeAlcance([...events, events[0]], questions, []), /repetido/)
})
