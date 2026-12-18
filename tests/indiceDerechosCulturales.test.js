import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import {
  GRUPOS,
  crearEstadoGrupo,
  ordenarSubindices,
} from '../src/views/2026/indice_derechos_culturales/configuracion.js'
import {
  crearRanking,
  COLORES_POR_PUESTO,
} from '../src/views/2026/indice_derechos_culturales/compartidos/ranking.js'
import {
  crearCatalogoIndicadores,
  crearConsultaValores,
} from '../src/views/2026/indice_derechos_culturales/compartidos/indicadores.js'

const leer = (nombre) =>
  JSON.parse(
    readFileSync(
      new URL(
        `../public/content/2026/indice_derechos_culturales_datos/${nombre}.json`,
        import.meta.url,
      ),
      'utf8',
    ),
  )
const subindices = leer('subindices')
const localidades = leer('localidades')
const valores = leer('valores')
const preguntas = leer('preguntas')
const encuestas = leer('encuestas')
const catalogoDe = (grupo) => crearCatalogoIndicadores(subindices, grupo, preguntas, encuestas)

test('cada índice, subíndice, indicador y variable tiene un valor para Bogotá y cada localidad', () => {
  const codigos = new Set(subindices.map((item) => item.codigo))
  const territorios = localidades
    .filter((item) => item.es_localidad === 1 || item.cod_localidad === 97)
    .map((item) => item.cod_localidad)
    .sort((a, b) => a - b)
  assert.equal(codigos.size, subindices.length)
  assert.equal(valores.length, subindices.length * territorios.length)
  assert.deepEqual(
    subindices.reduce((tipos, item) => {
      tipos[item.tipo] = (tipos[item.tipo] ?? 0) + 1
      return tipos
    }, {}),
    { Subíndice: 16, Índice: 2, Indicador: 56, Variable: 201 },
  )
  assert.equal(
    new Set(valores.map((item) => `${item.codigo}:${item.cod_localidad}`)).size,
    valores.length,
  )
  for (const valor of valores) {
    assert.ok(codigos.has(valor.codigo))
    assert.ok(Number.isFinite(valor.valor) && valor.valor >= 0 && valor.valor <= 1)
    assert.equal(
      localidades.find((item) => item.cod_localidad === valor.cod_localidad)?.nombre,
      valor.localidad,
    )
  }
  for (const codigo of codigos) {
    assert.deepEqual(
      valores
        .filter((item) => item.codigo === codigo)
        .map((item) => item.cod_localidad)
        .sort((a, b) => a - b),
      territorios,
    )
  }
})

test('cada matriz empieza por su propio índice total y contiene solo su familia de subíndices', () => {
  assert.deepEqual(
    ordenarSubindices(
      subindices.filter((item) => item.grupo === 'IDC'),
      'IDC',
    ).map((item) => item.codigo),
    ['IDC', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6'],
  )
  assert.deepEqual(
    ordenarSubindices(
      subindices.filter((item) => item.grupo === 'DCDC'),
      'DCDC',
    ).map((item) => item.codigo),
    ['DCDC', 'H01', 'H02', 'H03', 'H04', 'H05', 'H06', 'H07', 'H08', 'H09', 'H10'],
  )
})

test('cada registro conserva un padre del nivel anterior dentro de su grupo', () => {
  const catalogo = new Map(subindices.map((item) => [item.codigo, item]))
  const tipoPadre = { Subíndice: 'Índice', Indicador: 'Subíndice', Variable: 'Indicador' }
  for (const item of subindices) {
    if (item.tipo === 'Índice') continue
    const padre = catalogo.get(item.subgrupo ?? item.grupo)
    assert.ok(padre, `Padre ausente para ${item.codigo}`)
    assert.equal(padre.tipo, tipoPadre[item.tipo], item.codigo)
    assert.equal(padre.grupo, item.grupo, item.codigo)
  }
})

test('los dos índices coinciden con el promedio de sus subíndices dentro de la precisión de la fuente', () => {
  for (const grupo of Object.values(GRUPOS)) {
    const codigos = subindices
      .filter((item) => item.grupo === grupo.codigo && item.tipo === 'Subíndice')
      .map((item) => item.codigo)
    for (const total of valores.filter((item) => item.codigo === grupo.codigoTotal)) {
      const partes = valores.filter(
        (item) => codigos.includes(item.codigo) && item.cod_localidad === total.cod_localidad,
      )
      const promedio = partes.reduce((suma, item) => suma + item.valor, 0) / partes.length
      assert.ok(Math.abs(promedio - total.valor) < 1e-9, `${grupo.codigo}: ${total.localidad}`)
    }
  }
})

test('DCDC tiene ranking propio y Bogotá conserva el valor publicado fuera de las 20 posiciones', () => {
  const idc = crearRanking(localidades, valores, 'IDC')
  const dcdc = crearRanking(localidades, valores, 'DCDC')
  assert.equal(idc.localidades[0].nombre, 'La Candelaria')
  assert.equal(dcdc.localidades[0].nombre, 'Sumapaz')
  assert.equal(dcdc.bogota.valor, 0.4806137512)
  assert.equal(dcdc.bogota.posicion, null)
  assert.deepEqual(
    dcdc.localidades.map((item) => item.posicion),
    Array.from({ length: 20 }, (_, i) => i + 1),
  )
  assert.ok(!dcdc.localidades.some((item) => item.codigo === 97))
})

test('el color de una localidad depende del puesto en cada columna y no del orden de la matriz', () => {
  const dcdc = crearRanking(localidades, valores, 'DCDC')
  const h01 = crearRanking(localidades, valores, 'H01')
  const sumapazDcdc = dcdc.localidades.find((item) => item.codigo === 20)
  const sumapazH01 = h01.localidades.find((item) => item.codigo === 20)
  assert.equal(sumapazDcdc.color, COLORES_POR_PUESTO[0])
  assert.notEqual(sumapazDcdc.color, sumapazH01.color)
  assert.equal(sumapazH01.color, COLORES_POR_PUESTO[sumapazH01.posicion - 1])
  assert.equal(
    dcdc.bogota.color,
    COLORES_POR_PUESTO[
      Math.min(20, 1 + dcdc.localidades.filter((item) => item.valor > dcdc.bogota.valor).length) - 1
    ],
  )
})

test('las selecciones y los criterios de ordenación de los grupos son independientes', () => {
  const idc = crearEstadoGrupo(GRUPOS.IDC)
  const dcdc = crearEstadoGrupo(GRUPOS.DCDC)
  idc.indice = 'C3'
  idc.ordenMatrizPor = 'C5'
  idc.ordenMatrizAsc = true
  idc.detalle.subindice = 'C2'
  idc.detalle.indicador = 'IDC_10'
  idc.detalle.territorio = 17
  assert.equal(dcdc.indice, 'DCDC')
  assert.equal(dcdc.ordenMatrizPor, 'DCDC')
  assert.equal(dcdc.ordenMatrizAsc, false)
  assert.deepEqual(dcdc.detalle, { subindice: '', indicador: '', territorio: 97 })
  assert.equal(idc.indice, 'C3')
  assert.equal(idc.ordenMatrizPor, 'C5')
})

test('el detalle de IDC relaciona las coordenadas, indicadores y variables mediante su padre', () => {
  const catalogo = catalogoDe('IDC')
  assert.deepEqual(
    catalogo.subindices.map((item) => item.codigo),
    ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'],
  )
  assert.equal(catalogo.indicadores.get('C1').length, 9)
  assert.equal(catalogo.variables.get('IDC_02').length, 14)
  assert.equal(catalogo.variables.get('IDC_09').length, 34)
  assert.ok(!catalogo.indicadores.has('H01'))
})

test('las variables se agrupan mediante el catálogo de preguntas, con orden y encuesta de la fuente', () => {
  const catalogo = catalogoDe('IDC')
  const asistencia = catalogo.preguntas.get('IDC_02')
  assert.equal(asistencia.length, 1)
  assert.equal(String(asistencia[0].numero), '15')
  assert.equal(asistencia[0].variables.length, 14)
  assert.equal(asistencia[0].clave, 'PACCP_2025_P15')
  assert.equal(asistencia[0].encuesta, 'PACCP 2025')
  assert.ok(asistencia[0].pregunta)
  const equipamientos = catalogo.preguntas.get('IDC_09')
  assert.deepEqual(
    equipamientos.map((item) => [String(item.numero), item.variables.length]),
    [
      ['32', 17],
      ['33', 17],
    ],
  )
  assert.equal(equipamientos[0].variables[1].codigo, 'IDC_09_02')
  assert.equal(equipamientos[0].variables[9].codigo, 'IDC_09_10')
  const sinEnunciado = catalogo.preguntas.get('IDC_17')
  assert.equal(sinEnunciado[0].pregunta, null)
  assert.equal(sinEnunciado[0].variables[0].texto_opcion, 'Ahorra o reutiliza agua')
})

test('todas las referencias a encuestas y preguntas existen y no quedan códigos provisionales', () => {
  const encuestasPorCodigo = new Map(encuestas.map((item) => [item.codigo, item]))
  const preguntasPorCodigo = new Map(preguntas.map((item) => [item.cod_pregunta, item]))
  assert.equal(encuestasPorCodigo.size, 4)
  assert.equal(preguntasPorCodigo.size, 46)
  assert.equal(preguntasPorCodigo.size, preguntas.length)
  for (const pregunta of preguntas) {
    assert.ok(encuestasPorCodigo.has(pregunta.cod_encuesta), pregunta.cod_pregunta)
  }
  for (const item of subindices) {
    if (item.tipo !== 'Indicador' && item.tipo !== 'Variable') continue
    const encuesta = encuestasPorCodigo.get(item.cod_encuesta)
    assert.ok(encuesta, item.codigo)
    assert.equal(item.encuesta, `${encuesta.sigla} ${encuesta.año_aplicación}`)
    if (item.tipo === 'Variable') {
      const pregunta = preguntasPorCodigo.get(item.cod_pregunta)
      assert.ok(pregunta, item.codigo)
      assert.equal(pregunta.cod_encuesta, item.cod_encuesta)
    }
  }
})

test('una pregunta se reutiliza entre indicadores e índices conservando sus propias variables', () => {
  const idc = catalogoDe('IDC')
  const dcdc = catalogoDe('DCDC')
  const idcAsistencia = idc.preguntas.get('IDC_02')[0]
  const dcdcAsistencia = dcdc.preguntas.get('H07_1')[0]
  assert.equal(idcAsistencia.clave, dcdcAsistencia.clave)
  assert.equal(idcAsistencia.pregunta, dcdcAsistencia.pregunta)
  assert.equal(dcdcAsistencia.encuesta, 'PACCP 2025')
  assert.equal(idcAsistencia.variables[0].codigo, 'IDC_02_01')
  assert.equal(dcdcAsistencia.variables[0].codigo, 'H07_1_01')
  assert.equal(idc.preguntas.get('IDC_03')[0].clave, idc.preguntas.get('IDC_07')[0].clave)
})

test('el enunciado depende del catálogo y no del texto duplicado en las variables', () => {
  const nuevasPreguntas = preguntas.map((item) =>
    item.cod_pregunta === 'PACCP_2025_P15' ? { ...item, pregunta: 'Enunciado actualizado' } : item,
  )
  const sinTextosDeReferencia = subindices.map((item) =>
    item.tipo === 'Variable'
      ? { ...item, num_pregunta: 999, encuesta: 'Etiqueta antigua', pregunta: 'Texto antiguo' }
      : item,
  )
  const catalogo = crearCatalogoIndicadores(
    sinTextosDeReferencia,
    'IDC',
    nuevasPreguntas,
    encuestas,
  )
  assert.equal(catalogo.preguntas.get('IDC_02')[0].pregunta, 'Enunciado actualizado')
  assert.equal(catalogo.preguntas.get('IDC_02')[0].numero, '15')
  assert.equal(catalogo.preguntas.get('IDC_02')[0].encuesta, 'PACCP 2025')
  assert.notEqual(catalogo.variables.get('IDC_02')[0].pregunta, 'Enunciado actualizado')
})

test('el detalle consulta el valor publicado de cada territorio y distingue el cero de un dato ausente', () => {
  const consultar = crearConsultaValores(valores)
  assert.equal(consultar('IDC_02_05', 97), 0.39923307306301503)
  assert.equal(consultar('IDC_02_05', 17), 0.423707144953505)
  assert.equal(consultar('IDC_23', 20), 0)
  assert.equal(consultar('IDC_02_05', 99), null)
  assert.equal(consultar('CODIGO_INEXISTENTE', 97), null)
})
