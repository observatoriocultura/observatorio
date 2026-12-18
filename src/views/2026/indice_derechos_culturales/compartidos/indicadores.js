const porCodigo = (a, b) => a.codigo.localeCompare(b.codigo, 'es', { numeric: true })

export function crearCatalogoIndicadores(registros, grupo, preguntas, encuestas) {
  const catalogo = registros.filter((item) => item.grupo === grupo)
  const preguntasPorCodigo = new Map(preguntas.map((item) => [item.cod_pregunta, item]))
  const encuestasPorCodigo = new Map(
    encuestas.map((item) => [
      item.codigo,
      [item.sigla || item.nombre, item.año_aplicación].filter(Boolean).join(' '),
    ]),
  )
  const hijos = (tipo) => {
    const grupos = new Map()
    for (const item of catalogo.filter((item) => item.tipo === tipo).sort(porCodigo)) {
      if (!grupos.has(item.subgrupo)) grupos.set(item.subgrupo, [])
      grupos.get(item.subgrupo).push(item)
    }
    return grupos
  }
  const variables = hijos('Variable')
  // Resolver las preguntas una sola vez por catálogo, no al cambiar de indicador o territorio.
  const preguntasPorIndicador = new Map()
  for (const [codigo, opciones] of variables) {
    const grupos = new Map()
    for (const variable of opciones) {
      const clave = variable.cod_pregunta || variable.codigo
      if (!grupos.has(clave)) {
        const pregunta = preguntasPorCodigo.get(clave)
        grupos.set(clave, {
          clave,
          numero: pregunta?.num_pregunta,
          orden: pregunta?.orden,
          pregunta: pregunta?.pregunta,
          encuesta: encuestasPorCodigo.get(pregunta?.cod_encuesta ?? variable.cod_encuesta),
          variables: [],
        })
      }
      grupos.get(clave).variables.push(variable)
    }
    preguntasPorIndicador.set(
      codigo,
      [...grupos.values()].sort((a, b) => (a.orden ?? Infinity) - (b.orden ?? Infinity)),
    )
  }
  return {
    subindices: catalogo.filter((item) => item.tipo === 'Subíndice').sort(porCodigo),
    indicadores: hijos('Indicador'),
    variables,
    preguntas: preguntasPorIndicador,
    encuestas: encuestasPorCodigo,
  }
}

export function crearConsultaValores(registros) {
  const valores = new Map(
    registros.map((item) => [`${item.codigo}:${item.cod_localidad}`, item.valor]),
  )
  return (codigo, territorio) => {
    const valor = valores.get(`${codigo}:${territorio}`)
    return typeof valor === 'number' && Number.isFinite(valor) ? valor : null
  }
}
