// Adapted from ayalammabel/clases_peliculas_V2, commit 76cea514.
import { createScope } from '../runtime.js'

export default function mount(host) {
  const scope = createScope(host)
  const { document, window, ResizeObserver, fetch, echarts } = scope
  const MOMENTOS_RECORRIDO = [
    {
      key: 'Antes',
      number: '01',
      intro: 'La experiencia comienza antes de llegar a la sala.',
    },
    {
      key: 'Durante',
      number: '02',
      intro:
        'El encuentro con el cine activa experiencias, emociones, conversaciones y nuevas formas de participación.',
    },
    {
      key: 'Después',
      number: '03',
      intro:
        'La experiencia continúa cuando lo vivido vuelve al aula y se convierte en conversación, reflexión y creación.',
    },
    {
      key: 'Permanece',
      number: '04',
      intro:
        'Algunos aprendizajes, intereses y vínculos con el cine permanecen más allá de la experiencia inmediata.',
    },
  ]

  let recorridoMomentIndex = 0

  function escapeHTML(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;')
  }

  async function loadJSON(path) {
    const response = await fetch(path)

    if (!response.ok) {
      throw new Error(`No fue posible cargar ${path}`)
    }

    return response.json()
  }

  function initializeRecorrido() {
    recorridoMomentIndex = 0
    renderRecorridoNavigation()
    initializeCartografiaV2()
  }

  function renderRecorridoNavigation() {
    const container = document.getElementById('recorrido-navigation')

    if (!container) {
      return
    }

    container.innerHTML = ''

    MOMENTOS_RECORRIDO.forEach((momento, index) => {
      const button = document.createElement('button')

      button.type = 'button'

      /* ---------------------------------------------
               ESTADO DEL MOMENTO
            --------------------------------------------- */

      if (index < recorridoMomentIndex) {
        button.className = 'completed'
      } else if (index === recorridoMomentIndex) {
        button.className = 'active'
      } else {
        button.className = 'upcoming'
      }

      button.innerHTML = `
                <span>
                    ${escapeHTML(momento.number)}
                </span>

                <span>
                    ${escapeHTML(momento.key)}
                </span>
            `

      button.setAttribute('aria-label', `Ir al momento ${momento.key}`)

      if (index === recorridoMomentIndex) {
        button.setAttribute('aria-current', 'step')
      }

      button.addEventListener('click', () => {
        recorridoMomentIndex = index

        renderRecorridoNavigation()

        renderRecorrido()

        scrollStoryIntoView()
      })

      container.appendChild(button)
    })
  }

  function renderRecorrido() {
    renderCartografiaV2()
  }

  function scrollStoryIntoView() {
    const chapter = document.getElementById('story-chapter')

    if (!chapter) {
      return
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    chapter.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',

      block: 'start',
    })
  }

  document.addEventListener('DOMContentLoaded', initializeRecorrido)

  let cv2Data,
    cv2Dim,
    cv2Sub,
    cv2Moment,
    cv2Quote = 0

  // ==========================================
  // INDICADORES GENERALES
  // ==========================================

  async function initializeCartografiaV2() {
    try {
      cv2Data = await loadJSON('data/docentes-cartografia-v2.json')

      const rows = cv2Data.aportes

      const cards = [
        [new Set(rows.map((r) => r.docente)).size, 'Docentes con aportes'],
        [rows.length, 'Aportes analizados'],
        [cv2Data.dimensiones.length, 'Dimensiones'],
        [cv2Data.subdimensiones.length, 'Subdimensiones'],
      ]

      document.getElementById('cartografia-v2-indicadores').innerHTML = cards
        .map(
          ([n, l]) => `
            <div>
                <strong>${n}</strong>
                <span>${l}</span>
            </div>
        `,
        )
        .join('')

      renderCartografiaV2()
    } catch (e) {
      document.getElementById('story-chapter').textContent =
        'No fue posible cargar los datos de cartografía.'

      console.error(e)
    }
  }

  // ==========================================
  // FORMATO DE PORCENTAJES
  // ==========================================

  function cv2Pct(p) {
    return (
      p.toLocaleString('es-CO', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }) + '%'
    )
  }

  // ==========================================
  // BARRAS APILADAS AL 100%
  // ==========================================

  function cv2Bar(name, n, total, code, selected, kind) {
    const p = total ? (n / total) * 100 : 0

    const q = 100 - p

    const small = p < 18
    const otherSmall = q < 18

    return `
        <button
            type="button"
            class="cv2-row ${selected ? 'is-selected' : ''}"
            data-${kind}="${code}"
            aria-pressed="${selected}"
            aria-label="${escapeHTML(name)}:
                identificada ${cv2Pct(p)},
                no identificada ${cv2Pct(q)}"
        >

            <span class="cv2-label">
                ${escapeHTML(name)}
                ${small ? ' · ' + cv2Pct(p) : ''}
                ${otherSmall ? ' · No identificada: ' + cv2Pct(q) : ''}
            </span>

            <span class="cv2-bar">

                <span
                    class="cv2-yes"
                    style="width:${p}%"
                >
                    ${small ? '' : cv2Pct(p)}
                </span>

                <span
                    class="cv2-no"
                    style="width:${q}%"
                >
                    ${otherSmall ? '' : cv2Pct(q)}
                </span>

            </span>

        </button>
    `
  }

  // ==========================================
  // VISUALIZACIÓN DE LA CARTOGRAFÍA
  // ==========================================

  function renderCartografiaOriginal() {
    if (!cv2Data) return

    const root = document.getElementById('story-chapter')

    const moment = MOMENTOS_RECORRIDO[recorridoMomentIndex]

    const rows = cv2Data.aportes.filter((r) => r.momento === moment.key)

    // Actualizar indicadores según el momento seleccionado

    const cards = [
      [new Set(rows.map((r) => r.docente)).size, 'Docentes con aportes'],
      [rows.length, 'Aportes analizados'],
      [cv2Data.dimensiones.length, 'Dimensiones'],
      [cv2Data.subdimensiones.length, 'Subdimensiones'],
    ]

    document.getElementById('cartografia-v2-indicadores').innerHTML = cards
      .map(
        ([n, l]) => `
            <div>
                <strong>${n}</strong>
                <span>${l}</span>
            </div>
        `,
      )
      .join('')

    // Dimensiones con aportes identificados

    const dims = cv2Data.dimensiones.filter(
      (d) => d.id.startsWith('D') && rows.some((r) => r.dimensiones.includes(d.id)),
    )

    // Categorías adicionales con aportes identificados

    const comps = cv2Data.dimensiones.filter(
      (d) => d.id.startsWith('C') && rows.some((r) => r.dimensiones.includes(d.id)),
    )

    // Conteo de aportes por dimensión

    const count = (d) => rows.filter((r) => r.dimensiones.includes(d)).length

    // Selección inicial al cambiar de momento

    if (cv2Moment !== moment.key) {
      cv2Moment = moment.key

      cv2Dim = [...dims].sort((a, b) => count(b.id) - count(a.id))[0].id

      cv2Sub = null
      cv2Quote = 0
    }

    const chosen = cv2Data.dimensiones.find((d) => d.id === cv2Dim)

    const inDim = rows.filter((r) => r.dimensiones.includes(cv2Dim))

    // Subdimensiones con frecuencia superior a cero

    const subs = cv2Data.subdimensiones.filter(
      (s) => s.dimension === cv2Dim && inDim.some((r) => r.subdimensiones.includes(s.id)),
    )

    // Testimonios asociados a la selección

    const quotes = inDim.filter((r) => !cv2Sub || r.subdimensiones.includes(cv2Sub))

    cv2Quote = Math.min(cv2Quote, Math.max(0, quotes.length - 1))

    const quotesPerPage = 3

    const visibleQuotes = quotes.slice(cv2Quote, cv2Quote + quotesPerPage)

    // Leyenda

    const legend = `
        <div class="cv2-legend">
            <span>
                <i></i> Identificada
            </span>
            <span>
                <i></i> No identificada
            </span>
        </div>
    `

    // Escala porcentual

    const axis = `
        <div class="cv2-axis">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
        </div>
    `

    // ==========================================
    // CONSTRUCCIÓN DE LA VISUALIZACIÓN
    // ==========================================

    root.innerHTML = `

        <header>

            <p class="story-small-label">
                ${moment.key}
            </p>

            <p>
                ${escapeHTML(moment.intro)}
            </p>

            <h2>Resultados por momento</h2>

            <p class="cv2-instruction">
                Selecciona una dimensión o subdimensión para explorar los testimonios asociados.
            </p>

        </header>

        <div class="cv2-grid">

            <!-- GRÁFICO IZQUIERDO -->

            <section class="cv2-main">

                <h3>Dimensiones</h3>

                ${legend}

                <div class="cv2-bars">

                    ${[...dims, ...comps]
                      .map((d) =>
                        cv2Bar(d.nombre, count(d.id), rows.length, d.id, cv2Dim === d.id, 'dim'),
                      )
                      .join('')}

                </div>

                ${axis}

                <p class="cv2-note">
                    El porcentaje se calcula dividiendo el número de
                    aportes asociados a cada dimensión entre el total
                    de aportes del momento seleccionado.
                </p>

            </section>

            <!-- GRÁFICO DERECHO -->

            <section class="cv2-detail">

                <h3>
                    ${subs.length ? 'Subdimensiones' : 'Detalle'}
                </h3>

                <p>
                    <strong>
                        ${escapeHTML(chosen.nombre)}
                    </strong>
                </p>

                ${
                  subs.length
                    ? legend +
                      subs
                        .map((s) =>
                          cv2Bar(
                            s.nombre,
                            inDim.filter((r) => r.subdimensiones.includes(s.id)).length,
                            inDim.length,
                            s.id,
                            cv2Sub === s.id,
                            'sub',
                          ),
                        )
                        .join('') +
                      axis +
                      `
                        <p class="cv2-note">
                            El porcentaje se calcula dividiendo el número de
                            aportes asociados a cada subdimensión entre el
                            total de aportes de la dimensión seleccionada.
                        </p>
                    `
                    : '<p class="cv2-note">Consulta los testimonios asociados.</p>'
                }

                <!-- TESTIMONIOS -->

                <div class="story-testimonios">

                    <p class="story-testimonio-label">TESTIMONIOS DE DOCENTES</p>

                    <div class="cv2-quote-context">
                        <span>
                            ${escapeHTML(chosen.nombre)}
                            ${
                              cv2Sub
                                ? ' · ' +
                                  escapeHTML(
                                    cv2Data.subdimensiones.find((s) => s.id === cv2Sub).nombre,
                                  )
                                : ''
                            }
                        </span>
                    </div>

                    ${
                      cv2Sub
                        ? `
                            <button
                                type="button"
                                class="cv2-reset"
                            >
                                Ver toda la dimensión
                            </button>
                        `
                        : ''
                    }

                    ${
                      visibleQuotes.length
                        ? `
                    
                            <div class="cv2-quotes-grid">
                    
                                ${visibleQuotes
                                  .map(
                                    (item) => `
                    
                                    <blockquote class="cv2-quote-card">
                    
                                        <span
                                            class="cv2-quote-mark"
                                            aria-hidden="true"
                                        >“</span>
                    
                                        <p>
                                            ${escapeHTML(item.texto)}
                                        </p>
                    
                                    </blockquote>
                    
                                `,
                                  )
                                  .join('')}
                    
                            </div>
                    
                            <div class="story-testimonio-controls">
                    
                                <button
                                    class="story-testimonio-prev"
                                    type="button"
                                    aria-label="Testimonios anteriores"
                                    ${cv2Quote === 0 ? 'disabled' : ''}
                                >
                                    ←
                                </button>
                    
                                <span class="story-testimonio-counter">
                    
                                    ${cv2Quote + 1}–${Math.min(
                                      cv2Quote + quotesPerPage,
                                      quotes.length,
                                    )} de ${quotes.length}
                    
                                </span>
                    
                                <button
                                    class="story-testimonio-next"
                                    type="button"
                                    aria-label="Testimonios siguientes"
                                    ${cv2Quote + quotesPerPage >= quotes.length ? 'disabled' : ''}
                                >
                                    →
                                </button>
                    
                            </div>
                    
                        `
                        : '<p>No hay testimonios asociados.</p>'
                    }
                </div>

            </section>

        </div>
    `

    // ==========================================
    // SELECCIÓN DE DIMENSIONES
    // ==========================================

    root.querySelectorAll('[data-dim]').forEach((b) => {
      b.onclick = () => {
        cv2Dim = b.dataset.dim
        cv2Sub = null
        cv2Quote = 0

        renderCartografiaV2()
      }
    })

    // ==========================================
    // SELECCIÓN DE SUBDIMENSIONES
    // ==========================================

    root.querySelectorAll('[data-sub]').forEach((b) => {
      b.onclick = () => {
        cv2Sub = b.dataset.sub
        cv2Quote = 0

        renderCartografiaV2()
      }
    })

    // ==========================================
    // NAVEGACIÓN ENTRE TESTIMONIOS
    // ==========================================

    root.querySelector('.cv2-reset')?.addEventListener('click', () => {
      cv2Sub = null
      cv2Quote = 0

      renderCartografiaV2()
    })

    root.querySelector('.story-testimonio-prev')?.addEventListener('click', () => {
      cv2Quote = Math.max(0, cv2Quote - 3)

      renderCartografiaV2()
    })

    root.querySelector('.story-testimonio-next')?.addEventListener('click', () => {
      cv2Quote += 3

      renderCartografiaV2()
    })
  }

  // ==========================================
  // GRÁFICOS ESTADÍSTICOS CON ECHARTS
  // ==========================================

  const cv2Charts = []

  function cv2DisposeCharts() {
    cv2Charts.forEach((item) => {
      item.observer?.disconnect()
      item.chart.dispose()
    })

    cv2Charts.length = 0
  }

  function cv2Echart(section, color) {
    if (!section || typeof echarts === 'undefined') {
      return
    }

    const buttons = Array.from(section.querySelectorAll('.cv2-row'))

    if (!buttons.length) return

    // Recuperar los datos calculados

    const data = buttons.map((button) => {
      const yes = button.querySelector('.cv2-yes')

      const p = Math.round((parseFloat(yes.style.width) || 0) * 10) / 10

      const code = button.dataset.dim || button.dataset.sub

      const category =
        cv2Data.dimensiones.find((d) => d.id === code) ||
        cv2Data.subdimensiones.find((s) => s.id === code)

      return {
        name: category.nombre,
        yes: p,
        no: Math.round((100 - p) * 10) / 10,
        selected: button.classList.contains('is-selected'),
        button: button,
      }
    })

    // Ordenar de mayor a menor porcentaje

    data.sort((a, b) => b.yes - a.yes)

    // Crear contenedor del gráfico

    const container = document.createElement('div')

    container.className = 'cv2-echart'

    container.style.height = Math.max(150, data.length * 66 + 65) + 'px'

    buttons[0].before(container)

    const chart = echarts.init(container, null, { renderer: 'svg' })

    try {
      chart.setOption({
        animation: true,

        animationDuration: 350,

        textStyle: {
          fontFamily: 'Nunito Sans, sans-serif',
          fontSize: 12,
          color: '#453D50',
        },

        grid: {
          top: 15,
          bottom: 38,
          left: 10,
          right: 18,
          containLabel: true,
        },

        tooltip: {
          trigger: 'axis',

          axisPointer: {
            type: 'shadow',
            shadowStyle: {
              color: 'rgba(121,85,157,0.07)',
            },
          },

          confine: true,

          formatter: function (params) {
            const item = data[params[0].dataIndex]

            return `
                        <strong>
                            ${escapeHTML(item.name)}
                        </strong>
                        <br>
                        Identificada: ${cv2Pct(item.yes)}
                        <br>
                        No identificada: ${cv2Pct(item.no)}
                    `
          },
        },

        // EJE HORIZONTAL

        xAxis: {
          type: 'value',

          min: 0,
          max: 100,
          interval: 25,

          axisLabel: {
            formatter: '{value}%',
            color: '#756D80',
            fontSize: 11,
          },

          axisLine: {
            show: true,
            lineStyle: {
              color: '#CFC9D6',
            },
          },

          axisTick: {
            show: false,
          },

          splitLine: {
            show: true,
            lineStyle: {
              color: '#E2DEE7',
              type: 'dashed',
            },
          },
        },

        // EJE VERTICAL

        yAxis: {
          type: 'category',

          inverse: true,

          data: data.map((d) => ({
            value: d.name,

            textStyle: {
              fontWeight: d.selected ? 700 : 400,

              color: d.selected ? (color === '#EAC64D' ? '#856514' : '#55347D') : '#453D50',

              backgroundColor: d.selected
                ? color === '#EAC64D'
                  ? '#FFF5D6'
                  : '#F0E8F6'
                : 'transparent',

              borderRadius: 4,

              padding: d.selected ? [4, 6] : 0,
            },
          })),

          axisTick: {
            show: false,
          },

          axisLine: {
            show: false,
          },

          axisLabel: {
            interval: 0,

            width: Math.max(105, Math.min(175, container.clientWidth * 0.35)),

            overflow: 'break',

            lineHeight: 15,

            fontSize: 11,

            margin: 10,

            color: '#453D50',
          },
        },

        // BARRAS APILADAS

        series: [
          // PORCENTAJE IDENTIFICADO

          {
            name: 'Identificada',

            type: 'bar',

            stack: 'total',

            barMaxWidth: 30,

            data: data.map((d) => ({
              value: d.yes,

              itemStyle: {
                color: d.selected ? (color === '#EAC64D' ? '#E1B62D' : '#55347D') : color,

                opacity: d.selected || !data.some((x) => x.selected) ? 1 : 0.55,

                borderColor: d.selected
                  ? color === '#EAC64D'
                    ? '#B38B16'
                    : '#40225F'
                  : 'transparent',

                borderWidth: d.selected ? 1.5 : 0,
              },

              label: {
                show: true,

                position: d.yes < 20 ? 'right' : 'inside',

                distance: 5,

                fontSize: 11,

                fontWeight: 600,

                color: d.yes < 20 ? '#55347D' : color === '#EAC64D' ? '#453718' : '#FFFFFF',

                formatter: cv2Pct(d.yes),
              },
            })),
          },

          // PORCENTAJE NO IDENTIFICADO

          {
            name: 'No identificada',

            type: 'bar',

            stack: 'total',

            barMaxWidth: 30,

            itemStyle: {
              color: '#E4E1E8',
            },

            data: data.map((d) => ({
              value: d.no,

              label: {
                show: true,

                position: d.no < 20 ? 'left' : 'inside',

                distance: 5,

                fontSize: 11,

                color: '#453D50',

                formatter: cv2Pct(d.no),
              },
            })),
          },
        ],
      })

      // Seleccionar dimensión o subdimensión

      chart.on('click', function (params) {
        if (params.componentType === 'series' && data[params.dataIndex]) {
          data[params.dataIndex].button.click()
        }
      })

      // Ocultar gráficos anteriores

      buttons.forEach((button) => {
        button.style.display = 'none'
      })

      const axis = section.querySelector('.cv2-axis')

      if (axis) {
        axis.style.display = 'none'
      }

      // Adaptar al tamaño de pantalla

      const observer = new ResizeObserver(() => {
        chart.resize()
      })

      observer.observe(container)

      cv2Charts.push({
        chart,
        observer,
      })
    } catch (error) {
      chart.dispose()

      container.remove()

      console.error('Error en ECharts:', error)
    }
  }

  // ==========================================
  // REUTILIZAR LA VISUALIZACIÓN EXISTENTE
  // ==========================================

  function renderCartografiaV2() {
    cv2DisposeCharts()

    renderCartografiaOriginal()

    // Ubicar los testimonios debajo de ambos gráficos

    const grid = document.querySelector('.cv2-grid')

    const testimonios = document.querySelector('.cv2-detail .story-testimonios')

    if (grid && testimonios) {
      grid.appendChild(testimonios)
    }

    cv2Echart(document.querySelector('.cv2-main'), '#79559D')

    cv2Echart(document.querySelector('.cv2-detail'), '#EAC64D')
  }

  ;(async function () {
    const root = document.getElementById('trayectoria-v2')

    if (!root) return

    const esMediadores = root.dataset.actor === 'mediadores'
    const corte = esMediadores ? 5 : 6

    const esc = (x) =>
      String(x).replace(
        /[&<>"']/g,
        (c) =>
          ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
          })[c],
      )

    const pct = (x) =>
      Number(x).toLocaleString('es-CO', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }) + '%'

    let data
    let moment
    let dim
    let sub
    let page = 0
    let charts = []
    let pending = []

    try {
      const r = await fetch(
        esMediadores ? 'data/mediadores-trayectoria-v2.json' : 'data/docentes-trayectoria-v2.json',
      )

      if (!r.ok) throw Error(r.status)

      data = await r.json()
    } catch {
      root.textContent = 'No fue posible cargar el mapa de trayectoria.'
      return
    }

    moment = data.componentes[0]

    // NAVEGACIÓN

    function nav() {
      const groups = [
        ['Trayectoria de la experiencia', data.componentes.slice(0, corte), 0],
        ['Proyecciones de la experiencia', data.componentes.slice(corte), corte],
      ]

      return `
            <div class="tv2-nav">
                ${groups
                  .map(
                    ([title, items, offset]) => `
                    <div class="tv2-nav-group">
                        <p>${title}</p>

                        <div class="tv2-steps" style="--steps:${items.length}">

                            ${items
                              .map(
                                (m, i) => `
                                <button
                                    type="button"
                                    class="tv2-step ${m === moment ? 'active' : ''}"
                                    aria-pressed="${m === moment}"
                                    data-moment="${esc(m)}"
                                >
                                    <i></i>
                                    <small>
                                        ${String(offset + i + 1).padStart(2, '0')}
                                    </small>
                                    <span>${esc(m)}</span>
                                </button>
                            `,
                              )
                              .join('')}

                        </div>
                    </div>
                `,
                  )
                  .join('')}
            </div>
        `
    }

    // LEYENDAS

    function legend(color) {
      return `
            <div class="tv2-legend">
                <span>
                    <i style="background:${color}"></i>
                    Identificada
                </span>
                <span>
                    <i style="background:#e3dfe7"></i>
                    No identificada
                </span>
            </div>
        `
    }

    // GRÁFICOS

    function chart(id, rows, key, label, value, selected, color, select) {
      const el = root.querySelector('#' + id)

      if (!el) return

      if (!rows.length) {
        el.textContent = 'No hay categorías identificadas.'
        return
      }

      const names = rows.map((r) => r[label])

      const vals = rows.map((r) => Math.round(Number(r[value]) * 10) / 10)

      el.style.height = Math.max(175, rows.length * 72 + 55) + 'px'

      let ch

      try {
        ch = echarts.init(el, null, {
          renderer: 'svg',
        })

        ch.setOption({
          animation: false,

          grid: {
            left: '41%',
            right: '10%',
            top: 12,
            bottom: 38,
          },

          tooltip: {
            trigger: 'axis',
            confine: true,

            axisPointer: {
              type: 'shadow',
            },

            formatter: (params) => {
              const i = params?.[0]?.dataIndex

              if (!rows[i]) return ''

              return `
                            <strong>${esc(names[i])}</strong><br>
                            Identificada: ${pct(vals[i])}<br>
                            No identificada: ${pct(100 - vals[i])}
                        `
            },
          },

          xAxis: {
            type: 'value',
            min: 0,
            max: 100,
            interval: 25,

            axisLabel: {
              formatter: '{value}%',
              color: '#777',
            },

            splitLine: {
              lineStyle: {
                type: 'dashed',
                color: '#dedbe3',
              },
            },
          },

          yAxis: {
            type: 'category',
            inverse: true,
            data: names,
            triggerEvent: true,

            axisTick: {
              show: false,
            },

            axisLine: {
              show: false,
            },

            axisLabel: {
              interval: 0,
              width: Math.max(75, el.clientWidth * 0.36),
              overflow: 'break',
              fontSize: 12,
              color: '#514959',

              formatter: (name) => {
                const row = rows.find((r) => r[label] === name)

                if (row && row[key] === selected) {
                  return String(name)
                }

                return String(name)
              },

              rich: {
                sel: {
                  color: '#503477',
                  fontWeight: 'bold',
                  backgroundColor: '#eee8f5',
                  padding: 4,
                  width: Math.max(65, el.clientWidth * 0.34),
                  overflow: 'break',
                },
              },
            },
          },

          series: [
            {
              name: 'Identificada',
              type: 'bar',
              stack: 'total',
              barMaxWidth: 32,

              data: vals.map((v, i) => ({
                value: v,

                itemStyle: {
                  color:
                    rows[i][key] === selected
                      ? color === '#edca56'
                        ? '#d5aa31'
                        : '#503477'
                      : color,
                },

                label: {
                  position: v < 18 ? 'right' : 'inside',
                  color: v < 18 ? '#503477' : color === '#edca56' ? '#463700' : '#fff',
                },
              })),

              label: {
                show: true,
                formatter: (p) => pct(p.value),
                fontSize: 12,
                fontWeight: 'bold',
              },
            },

            {
              name: 'No identificada',
              type: 'bar',
              stack: 'total',
              barMaxWidth: 32,

              itemStyle: {
                color: '#e3dfe7',
              },

              data: vals.map((v) => ({
                value: Math.round((100 - v) * 10) / 10,

                label: {
                  position: 100 - v < 18 ? 'right' : 'inside',
                },
              })),

              label: {
                show: true,
                formatter: (p) => pct(p.value),
                fontSize: 12,
                color: '#423b4b',
              },
            },
          ],
        })

        ch.on('click', (p) => {
          const i = p.componentType === 'yAxis' ? names.indexOf(p.value) : p.dataIndex

          if (rows[i]) {
            select(rows[i][key])
          }
        })

        charts.push(ch)
      } catch (error) {
        console.warn('ECharts trayectoria:', error)

        if (ch) {
          try {
            ch.dispose()
          } catch {
            /* A failed chart may already be disposed. */
          }
        }

        // Gráfico alternativo si ECharts presenta un error.

        el.style.height = 'auto'

        const w = 620
        const left = 245
        const plot = 340
        const h = rows.length * 72 + 42

        const axes = [0, 25, 50, 75, 100]
          .map((v) => {
            const x = left + (plot * v) / 100

            return `
                    <line
                        x1="${x}" y1="4"
                        x2="${x}" y2="${h - 30}"
                        stroke="#dedbe3"
                        stroke-dasharray="4 3"
                    />

                    <text
                        x="${x}" y="${h - 9}"
                        text-anchor="middle"
                        font-size="12" fill="#777"
                    >${v}%</text>
                `
          })
          .join('')

        const bars = rows
          .map((r, i) => {
            const v = vals[i]
            const y = i * 72 + 12
            const active = r[key] === selected

            const barColor = active ? (color === '#edca56' ? '#d5aa31' : '#503477') : color

            const lines = []
            let line = ''

            for (const word of names[i].split(' ')) {
              if (line && (line + ' ' + word).length > 34) {
                lines.push(line)
                line = word
              } else {
                line += (line ? ' ' : '') + word
              }
            }

            if (line) lines.push(line)

            const yesX = left + plot * (v < 18 ? v / 100 + 0.015 : v / 200)

            const noX = v > 82 ? left + plot : left + (plot * (100 + v)) / 200

            return `
                    <g
                        tabindex="0"
                        role="button"
                        data-chart-index="${i}"
                        aria-label="${esc(names[i] + ' ' + pct(v))}"
                        style="cursor:pointer"
                    >

                        ${
                          active
                            ? `
                            <rect
                                x="0" y="${y - 4}"
                                width="236" height="62"
                                rx="5" fill="#eee8f5"
                            />
                        `
                            : ''
                        }

                        <text
                            x="230"
                            y="${y + 16 - (lines.length - 1) * 7}"
                            text-anchor="end"
                            font-size="12"
                            fill="#503477"
                            font-weight="${active ? 'bold' : 'normal'}"
                        >
                            ${lines
                              .map(
                                (l, j) => `
                                <tspan x="230" dy="${j ? 15 : 0}">
                                    ${esc(l)}
                                </tspan>
                            `,
                              )
                              .join('')}
                        </text>

                        <rect
                            x="${left}" y="${y}"
                            width="${plot}" height="30"
                            fill="#e3dfe7"
                        />

                        <rect
                            x="${left}" y="${y}"
                            width="${(plot * v) / 100}"
                            height="30" fill="${barColor}"
                        />

                        <text
                            x="${yesX}" y="${y + 20}"
                            text-anchor="${v < 18 ? 'start' : 'middle'}"
                            font-size="12" font-weight="bold"
                            fill="${v < 18 || color === '#edca56' ? '#503477' : '#fff'}"
                        >
                            ${pct(v)}
                        </text>

                        <text
                            x="${noX}"
                            y="${v > 82 ? y + 46 : y + 20}"
                            text-anchor="${v > 82 ? 'end' : 'middle'}"
                            font-size="12" fill="#423b4b"
                        >
                            ${pct(100 - v)}
                        </text>

                    </g>
                `
          })
          .join('')

        el.innerHTML = `
                <svg
                    viewBox="0 0 ${w} ${h}"
                    width="100%"
                    role="img"
                    aria-label="Gráfico de porcentajes"
                    style="display:block"
                >
                    ${axes}
                    ${bars}
                </svg>
            `

        el.querySelectorAll('[data-chart-index]').forEach((g) => {
          const activate = () => {
            select(rows[Number(g.dataset.chartIndex)][key])
          }

          g.addEventListener('click', activate)

          g.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              activate()
            }
          })
        })
      }
    }

    // ACTUALIZACIÓN DE GRÁFICOS

    function showCharts() {
      if (!root.clientWidth) return

      if (pending.length) {
        const work = pending
        pending = []

        work.forEach((fn) => {
          try {
            fn()
          } catch (e) {
            console.error('Gráfico trayectoria:', e)
          }
        })
      } else {
        charts.forEach((c) => c.resize())
      }
    }

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(showCharts)

      observer.observe(root)
    }

    window.addEventListener('resize', showCharts)

    // CONTENIDO PRINCIPAL

    function render() {
      charts.forEach((c) => c.dispose())

      charts = []
      pending = []

      const a = data.aportes.filter((x) => x.componente === moment)

      const ds = data.resultados_dimensiones
        .filter((x) => x.componente === moment && x.frecuencia > 0)
        .sort((a, b) => b.frecuencia - a.frecuencia)

      if (!ds.some((x) => x.id_dimension === dim)) {
        dim = ds[0]?.id_dimension
        sub = null
        page = 0
      }

      const ss = data.resultados_subdimensiones
        .filter((x) => x.componente === moment && x.id_dimension === dim && x.frecuencia > 0)
        .sort((a, b) => b.frecuencia - a.frecuencia)

      const quotes = a.filter(
        (x) => x.dimensiones.includes(dim) && (!sub || x.subdimensiones.includes(sub)),
      )

      const title = data.dimensiones.find((x) => x.id === dim)?.nombre || ''

      const subtitle = data.subdimensiones.find((x) => x.id === sub)?.nombre

      // INDICADORES

      const cards = [
        ...(!esMediadores
          ? [[new Set(a.flatMap((x) => x.docentes || [])).size, 'Docentes participantes']]
          : []),
        [new Set(a.map((x) => x.grupo)).size, 'Grupos'],
        [a.length, 'Aportes colectivos'],
        [data.dimensiones.length, 'Dimensiones'],
        [data.subdimensiones.length, 'Subdimensiones'],
      ]
      root.innerHTML = `

            ${nav()}

            <div class="tv2-kpis">

                ${cards
                  .map(
                    ([n, l]) => `
                    <div>
                        <strong>${n}</strong>
                        <span>${l}</span>
                    </div>
                `,
                  )
                  .join('')}

            </div>

            <h3>${esc(moment)}</h3>

            <h2 class="tv2-results">
                Resultados por componente
            </h2>

            <p class="tv2-note">
                Selecciona una dimensión o subdimensión
                para explorar los testimonios asociados.
            </p>

            <div class="tv2-grid">

                <section>

                    <h3>Dimensiones</h3>

                    ${legend('#765297')}

                    <div id="tv2-dims" class="tv2-chart"></div>

                    <p class="tv2-note">
                        El porcentaje se calcula dividiendo
                        los aportes asociados a cada dimensión
                        entre el total de aportes del componente.
                    </p>

                </section>

                <section>

                    <h3>Subdimensiones</h3>

                    <p>
                        <strong>${esc(title)}</strong>
                    </p>

                    ${legend('#edca56')}

                    <div id="tv2-subs" class="tv2-chart"></div>

                    <p class="tv2-note">
                        El porcentaje se calcula dividiendo
                        los aportes asociados a cada subdimensión
                        entre el total de aportes de la dimensión seleccionada.
                    </p>

                </section>

            </div>

            <section class="tv2-test">

                <h3>Testimonios de ${esMediadores ? 'mediadores' : 'docentes'}</h3>

                <p>
                    ${esc(title + (subtitle ? ' · ' + subtitle : ''))}
                </p>

                ${
                  sub
                    ? `
                    <button id="tv2-reset">
                        Ver toda la dimensión
                    </button>
                `
                    : ''
                }

                <div class="tv2-quotes">

                    ${quotes
                      .slice(page * 3, page * 3 + 3)
                      .map(
                        (q) => `
                        <blockquote>
                            <b>“</b>
                            <p>${esc(q.texto)}</p>
                        </blockquote>
                    `,
                      )
                      .join('')}

                </div>

                ${
                  quotes.length
                    ? `

                    <div class="tv2-pager">

                        <button
                            id="tv2-prev"
                            ${page === 0 ? 'disabled' : ''}
                        >←</button>

                        ${page * 3 + 1}–${Math.min(page * 3 + 3, quotes.length)}
                        de ${quotes.length}

                        <button
                            id="tv2-next"
                            ${(page + 1) * 3 >= quotes.length ? 'disabled' : ''}
                        >→</button>

                    </div>

                `
                    : '<p>No hay testimonios asociados.</p>'
                }

            </section>
        `

      // SELECCIÓN DEL COMPONENTE

      root.querySelectorAll('[data-moment]').forEach((b) => {
        b.onclick = () => {
          moment = b.dataset.moment
          dim = null
          sub = null
          page = 0

          render()
        }
      })

      // GENERACIÓN DE LOS DOS GRÁFICOS

      pending = [
        () =>
          chart(
            'tv2-dims',
            ds,
            'id_dimension',
            'dimension',
            'porcentaje',
            dim,
            '#765297',
            (code) => {
              dim = code
              sub = null
              page = 0
              render()
            },
          ),

        () =>
          chart(
            'tv2-subs',
            ss,
            'id_subdimension',
            'subdimension',
            'porcentaje_dentro_dimension',
            sub,
            '#edca56',
            (code) => {
              sub = code
              page = 0
              render()
            },
          ),
      ]

      // NAVEGACIÓN DE TESTIMONIOS

      root.querySelector('#tv2-reset')?.addEventListener('click', () => {
        sub = null
        page = 0
        render()
      })

      root.querySelector('#tv2-prev')?.addEventListener('click', () => {
        page--
        render()
      })

      root.querySelector('#tv2-next')?.addEventListener('click', () => {
        page++
        render()
      })

      showCharts()
    }

    render()
  })()

  document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('recomendaciones-v2')

    if (!root) return

    const COLORS = {
      purple: '#765397',
      purpleDark: '#503477',
      purpleLight: '#eee8f5',
      yellow: '#edc74f',
      gray: '#e1dfe5',
      text: '#302b36',
      muted: '#777080',
    }

    let data
    let selectedDimension = null
    let selectedSubdimension = null

    function esc(value) {
      return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
    }

    function formatPct(value) {
      return (
        Number(value).toLocaleString('es-CO', {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        }) + '%'
      )
    }

    try {
      const response = await fetch('data/docentes-recomendaciones-v2.json')

      if (!response.ok) {
        throw new Error(response.status)
      }

      data = await response.json()
    } catch (error) {
      console.error('Error cargando recomendaciones:', error)

      root.innerHTML = `
            <p>No fue posible cargar las recomendaciones.</p>
        `

      return
    }

    function getDimensionName(id) {
      return data.dimensiones.find((d) => d.id === id)?.nombre || id
    }

    function getSubdimensionName(id) {
      return data.subdimensiones.find((s) => s.id === id)?.nombre || id
    }

    function getDimensions() {
      return data.resultados_dimensiones

        .filter((d) => Number(d.frecuencia) > 0)

        .map((d) => ({
          ...d,
          nombre: getDimensionName(d.id_dimension),
        }))

        .sort((a, b) => b.porcentaje - a.porcentaje)
    }

    function getSubdimensions() {
      return data.resultados_subdimensiones

        .filter((s) => s.id_dimension === selectedDimension && Number(s.frecuencia) > 0)

        .map((s) => ({
          ...s,
          nombre: getSubdimensionName(s.id_subdimension),
        }))

        .sort((a, b) => b.porcentaje - a.porcentaje)
    }

    const dimensions = getDimensions()

    selectedDimension =
      dimensions.find((d) => d.frecuencia > 0)?.id_dimension || dimensions[0]?.id_dimension

    function indicators() {
      return `
            <div class="rv2-indicators">

                <div class="rv2-indicator">
                    <strong>${data.indicadores.docentes}</strong>
                    <span>Docentes con aportes</span>
                </div>

                <div class="rv2-indicator">
                    <strong>${data.indicadores.aportes}</strong>
                    <span>Recomendaciones analizadas</span>
                </div>

                <div class="rv2-indicator">
                    <strong>${data.dimensiones.length}</strong>
                    <span>Dimensiones</span>
                </div>

                <div class="rv2-indicator">
                    <strong>${data.subdimensiones.length}</strong>
                    <span>Subdimensiones</span>
                </div>

            </div>
        `
    }

    function render() {
      root.innerHTML = `
            ${indicators()}

            <div class="rv2-question">

                <p class="rv2-label">
                    RECOMENDACIONES
                </p>

                <p>
                    ${esc(data.pregunta)}
                </p>

            </div>

            <h2 class="rv2-results-title">
                Resultados de las recomendaciones
            </h2>

            <p class="rv2-instruction">
                Selecciona una dimensión o subdimensión
                para explorar los testimonios asociados.
            </p>

            <div class="rv2-grid">

                <div class="rv2-card">

                    <h3>Dimensiones</h3>

                    <div
                        id="rv2-dim-chart"
                        class="rv2-chart"
                    ></div>

                    <p class="rv2-note">
                        El porcentaje se calcula dividiendo
                        las recomendaciones asociadas a cada
                        dimensión entre el total de
                        recomendaciones analizadas.
                    </p>

                </div>

                <div class="rv2-card">

                    <h3>Subdimensiones</h3>

                    <h4 id="rv2-subdimension-title"></h4>

                    <div
                        id="rv2-subdim-chart"
                        class="rv2-chart"
                    ></div>

                    <p class="rv2-note">
                        El porcentaje se calcula dividiendo
                        las recomendaciones asociadas a cada
                        subdimensión entre el total de
                        recomendaciones de la dimensión
                        seleccionada.
                    </p>

                </div>

            </div>

            <div class="rv2-card rv2-testimonies">

                <h3>Recomendaciones de docentes</h3>

                <div
                    id="rv2-testimony-filter"
                    class="rv2-filter"
                ></div>

                <div id="rv2-testimony-list"></div>

            </div>
        `

      resizeAndDraw()
    }

    function drawChart(el, rows, color, selectedId, idKey, onSelect) {
      const width = 620
      const left = 235
      const right = 30
      const top = 60
      const rowHeight = 78

      const plotWidth = width - left - right
      const plotHeight = rows.length * rowHeight
      const height = top + plotHeight + 45

      const ticks = [0, 25, 50, 75, 100]

      function wrapText(value, maxLength = 29) {
        const words = value.split(' ')
        const lines = []

        let line = ''

        words.forEach((word) => {
          if ((line + ' ' + word).trim().length > maxLength) {
            if (line) lines.push(line)

            line = word
          } else {
            line = (line + ' ' + word).trim()
          }
        })

        if (line) lines.push(line)

        return lines
      }

      const grid = ticks
        .map((tick) => {
          const x = left + (plotWidth * tick) / 100

          return `
                <line
                    x1="${x}"
                    y1="${top}"
                    x2="${x}"
                    y2="${top + plotHeight}"
                    stroke="#dedbe3"
                    stroke-dasharray="5 4"
                />

                <text
                    x="${x}"
                    y="${top + plotHeight + 25}"
                    text-anchor="middle"
                    fill="#777080"
                    font-size="12"
                >
                    ${tick}%
                </text>
            `
        })
        .join('')

      const bars = rows
        .map((row, i) => {
          const percentage = Math.max(0, Math.min(100, Number(row.porcentaje)))

          const remaining = 100 - percentage

          const y = top + i * rowHeight

          const barY = y + 22
          const barHeight = 30

          const identifiedWidth = (plotWidth * percentage) / 100

          const remainingWidth = (plotWidth * remaining) / 100

          const active = row[idKey] === selectedId

          const barColor = active && color === COLORS.purple ? COLORS.purpleDark : color

          const lines = wrapText(row.nombre)

          const labelY = y + rowHeight / 2 - (lines.length - 1) * 7

          const label = lines
            .map(
              (line, j) => `

                <tspan
                    x="${left - 12}"
                    dy="${j === 0 ? 0 : 15}"
                >
                    ${esc(line)}
                </tspan>

            `,
            )
            .join('')

          const total = row.total_transcripciones ?? row.total_dimension ?? 0

          return `

                <g
                    data-chart-id="${esc(row[idKey])}"
                    role="button"
                    tabindex="0"
                    aria-pressed="${active}"
                    aria-label="${esc(row.nombre)}: ${formatPct(percentage)}"
                    style="cursor:pointer;"
                >

                    <title>
                        ${esc(row.nombre)}:
                        ${row.frecuencia} de ${total}
                        (${formatPct(percentage)})
                    </title>

                    <rect
                        x="0"
                        y="${y + 3}"
                        width="${width}"
                        height="${rowHeight - 6}"
                        fill="transparent"
                    />

                    ${
                      active
                        ? `
                        <rect
                            x="2"
                            y="${y + 5}"
                            width="${left - 8}"
                            height="${rowHeight - 10}"
                            rx="5"
                            fill="#eee8f5"
                        />
                    `
                        : ''
                    }

                    <text
                        x="${left - 12}"
                        y="${labelY}"
                        text-anchor="end"
                        fill="#503477"
                        font-size="12"
                        font-weight="${active ? 700 : 400}"
                    >
                        ${label}
                    </text>

                    <rect
                        x="${left}"
                        y="${barY}"
                        width="${identifiedWidth}"
                        height="${barHeight}"
                        fill="${barColor}"
                    />

                    <rect
                        x="${left + identifiedWidth}"
                        y="${barY}"
                        width="${remainingWidth}"
                        height="${barHeight}"
                        fill="#e1dfe5"
                    />

                    ${
                      percentage >= 10
                        ? `
                        <text
                            x="${left + identifiedWidth / 2}"
                            y="${barY + 19}"
                            text-anchor="middle"
                            font-size="12"
                            font-weight="700"
                            fill="${color === COLORS.yellow ? '#463613' : '#ffffff'}"
                        >
                            ${formatPct(percentage)}
                        </text>
                    `
                        : ''
                    }

                    ${
                      remaining >= 10
                        ? `
                        <text
                            x="${left + identifiedWidth + remainingWidth / 2}"
                            y="${barY + 19}"
                            text-anchor="middle"
                            font-size="12"
                            fill="#524d59"
                        >
                            ${formatPct(remaining)}
                        </text>
                    `
                        : ''
                    }

                </g>

            `
        })
        .join('')

      el.style.height = 'auto'

      el.innerHTML = `

            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 ${width} ${height}"
                width="100%"
                style="display:block;height:auto;overflow:visible;font-family:inherit;"
                aria-label="Gráfico de porcentajes"
            >

                <circle
                    cx="220"
                    cy="25"
                    r="6"
                    fill="${color}"
                />

                <text
                    x="232"
                    y="29"
                    font-size="13"
                    fill="#625c6b"
                >
                    Identificada
                </text>

                <circle
                    cx="350"
                    cy="25"
                    r="6"
                    fill="#e1dfe5"
                />

                <text
                    x="362"
                    y="29"
                    font-size="13"
                    fill="#625c6b"
                >
                    No identificada
                </text>

                ${grid}

                ${bars}

            </svg>
        `

      el.querySelectorAll('[data-chart-id]').forEach((item) => {
        function select() {
          onSelect(item.dataset.chartId)
        }

        item.addEventListener('click', select)

        item.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()

            select()
          }
        })
      })
    }

    function drawDimensions() {
      const el = document.getElementById('rv2-dim-chart')

      if (!el) return

      const rows = getDimensions()

      drawChart(el, rows, COLORS.purple, selectedDimension, 'id_dimension', (id) => {
        selectedDimension = id

        selectedSubdimension = null

        drawDimensions()

        drawSubdimensions()

        renderTestimonies()
      })
    }

    function drawSubdimensions() {
      const el = document.getElementById('rv2-subdim-chart')

      const title = document.getElementById('rv2-subdimension-title')

      if (!el || !title) return

      title.textContent = getDimensionName(selectedDimension)

      const rows = getSubdimensions()

      const hasResponses = rows.some((r) => r.total_dimension > 0)

      if (!hasResponses) {
        el.style.height = 'auto'

        el.innerHTML = `
                <p class="rv2-empty">
                    No se identificaron recomendaciones
                    asociadas a esta dimensión.
                </p>
            `

        return
      }

      drawChart(el, rows, COLORS.yellow, selectedSubdimension, 'id_subdimension', (id) => {
        selectedSubdimension = selectedSubdimension === id ? null : id

        drawSubdimensions()

        renderTestimonies()
      })
    }

    function renderTestimonies() {
      const list = document.getElementById('rv2-testimony-list')

      const filter = document.getElementById('rv2-testimony-filter')

      if (!list || !filter) return

      const ids = new Set(
        data.clasificaciones

          .filter(
            (c) =>
              c.id_dimension === selectedDimension &&
              (!selectedSubdimension || c.id_subdimension === selectedSubdimension),
          )

          .map((c) => String(c.id_transcripcion)),
      )

      const testimonies = data.transcripciones.filter((t) => ids.has(String(t.id_transcripcion)))

      filter.innerHTML = `

            <p>

                <strong>
                    ${esc(getDimensionName(selectedDimension))}
                </strong>

                ${
                  selectedSubdimension ? ` · ${esc(getSubdimensionName(selectedSubdimension))}` : ''
                }

            </p>

            <span>
                ${testimonies.length}
                recomendaciones asociadas
            </span>

        `

      if (!testimonies.length) {
        list.innerHTML = `
                <p class="rv2-empty">
                    No se encontraron recomendaciones
                    asociadas a esta selección.
                </p>
            `

        return
      }

      list.innerHTML = testimonies
        .map(
          (t) => `

            <article class="rv2-testimony">

                <span class="rv2-testimony-id">

                    Docente · ${esc(t.id_transcripcion)}

                </span>

                <p>

                    “${esc(t.transcripcion)}”

                </p>

            </article>

        `,
        )
        .join('')
    }

    function resizeAndDraw() {
      drawDimensions()

      drawSubdimensions()

      renderTestimonies()
    }

    render()
  })

  document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('aportes-v2')

    if (!root) return

    const COLORS = {
      purple: '#765397',
      purpleDark: '#503477',
      purpleLight: '#eee8f5',
      yellow: '#edc74f',
      gray: '#e1dfe5',
      text: '#302b36',
      muted: '#777080',
    }

    let data
    let selectedDimension = null
    let selectedSubdimension = null

    /* =====================================================
       FUNCIONES GENERALES
    ===================================================== */

    function esc(value) {
      return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
    }

    function formatPct(value) {
      return (
        Number(value).toLocaleString('es-CO', {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        }) + '%'
      )
    }

    /* =====================================================
       CARGA DE DATOS
    ===================================================== */

    try {
      const response = await fetch('data/docentes-aportes-v2.json')

      if (!response.ok) {
        throw new Error(response.status)
      }

      data = await response.json()
    } catch (error) {
      console.error('Error cargando aportes:', error)

      root.innerHTML = `
            <p class="rv2-empty">
                No fue posible cargar los aportes
                a la formación.
            </p>
        `

      return
    }

    /* =====================================================
       DIMENSIONES Y SUBDIMENSIONES
    ===================================================== */

    function getDimensionName(id) {
      return data.dimensiones.find((d) => d.id === id)?.nombre || id
    }

    function getSubdimensionName(id) {
      return data.subdimensiones.find((s) => s.id === id)?.nombre || id
    }

    function getDimensions() {
      return data.resultados_dimensiones

        .filter((d) => Number(d.frecuencia) > 0)

        .map((d) => ({
          ...d,
          nombre: getDimensionName(d.id_dimension),
        }))

        .sort((a, b) => b.porcentaje - a.porcentaje)
    }

    function getSubdimensions() {
      return data.resultados_subdimensiones

        .filter((s) => s.id_dimension === selectedDimension && Number(s.frecuencia) > 0)

        .map((s) => ({
          ...s,
          nombre: getSubdimensionName(s.id_subdimension),
        }))

        .sort((a, b) => b.porcentaje - a.porcentaje)
    }

    selectedDimension = getDimensions()[0]?.id_dimension || null

    /* =====================================================
       INDICADORES
    ===================================================== */

    function indicators() {
      return `

            <div class="rv2-indicators">

                <div class="rv2-indicator">
                    <strong>${data.indicadores.docentes}</strong>
                    <span>Docentes con aportes</span>
                </div>

                <div class="rv2-indicator">
                    <strong>${data.indicadores.aportes}</strong>
                    <span>Respuestas analizadas</span>
                </div>

                <div class="rv2-indicator">
                    <strong>${data.dimensiones.length}</strong>
                    <span>Dimensiones</span>
                </div>

                <div class="rv2-indicator">
                    <strong>${data.subdimensiones.length}</strong>
                    <span>Subdimensiones</span>
                </div>

            </div>

        `
    }

    /* =====================================================
       ESTRUCTURA DEL INSTRUMENTO
    ===================================================== */

    function render() {
      root.innerHTML = `

            ${indicators()}

            <div class="rv2-question">

                <p class="rv2-label">
                    APORTES A LA FORMACIÓN
                </p>

                <p>
                    ${esc(data.pregunta)}
                </p>

            </div>

            <h2 class="rv2-results-title">
                Resultados de los aportes a la formación
            </h2>

            <p class="rv2-instruction">
                Selecciona una dimensión o subdimensión
                para explorar los testimonios asociados.
            </p>

            <div class="rv2-grid">

                <div class="rv2-card">

                    <h3>Dimensiones</h3>

                    <div
                        id="av2-dim-chart"
                        class="rv2-chart"
                    ></div>

                    <p class="rv2-note">
                        El porcentaje se calcula dividiendo
                        las respuestas asociadas a cada
                        dimensión entre el total de
                        respuestas analizadas.
                    </p>

                </div>

                <div class="rv2-card">

                    <h3>Subdimensiones</h3>

                    <h4 id="av2-subdimension-title"></h4>

                    <div
                        id="av2-subdim-chart"
                        class="rv2-chart"
                    ></div>

                    <p class="rv2-note">
                        El porcentaje se calcula dividiendo
                        las respuestas asociadas a cada
                        subdimensión entre el total de
                        respuestas de la dimensión
                        seleccionada.
                    </p>

                </div>

            </div>

            <div class="rv2-card rv2-testimonies">

                <h3>Testimonios de docentes</h3>

                <div
                    id="av2-testimony-filter"
                    class="rv2-filter"
                ></div>

                <div
                    id="av2-testimony-list"
                    class="av2-testimony-list"
                ></div>

            </div>

        `

      drawDimensions()
      drawSubdimensions()
      renderTestimonies()
    }

    /* =====================================================
       GRÁFICOS SVG
    ===================================================== */

    function drawChart(el, rows, color, selectedId, idKey, onSelect) {
      const width = 620
      const left = 235
      const right = 30
      const top = 60
      const rowHeight = 78

      const plotWidth = width - left - right
      const plotHeight = rows.length * rowHeight
      const height = top + plotHeight + 45

      const ticks = [0, 25, 50, 75, 100]

      function wrapText(value, maxLength = 29) {
        const words = value.split(' ')
        const lines = []

        let line = ''

        words.forEach((word) => {
          if ((line + ' ' + word).trim().length > maxLength) {
            if (line) lines.push(line)

            line = word
          } else {
            line = (line + ' ' + word).trim()
          }
        })

        if (line) lines.push(line)

        return lines
      }

      const grid = ticks
        .map((tick) => {
          const x = left + (plotWidth * tick) / 100

          return `

                <line
                    x1="${x}"
                    y1="${top}"
                    x2="${x}"
                    y2="${top + plotHeight}"
                    stroke="#dedbe3"
                    stroke-dasharray="5 4"
                />

                <text
                    x="${x}"
                    y="${top + plotHeight + 25}"
                    text-anchor="middle"
                    fill="#777080"
                    font-size="12"
                >
                    ${tick}%
                </text>

            `
        })
        .join('')

      const bars = rows
        .map((row, i) => {
          const percentage = Math.max(0, Math.min(100, Number(row.porcentaje)))

          const remaining = 100 - percentage

          const y = top + i * rowHeight

          const barY = y + 22
          const barHeight = 30

          const identifiedWidth = (plotWidth * percentage) / 100

          const remainingWidth = (plotWidth * remaining) / 100

          const active = row[idKey] === selectedId

          const barColor = active && color === COLORS.purple ? COLORS.purpleDark : color

          const lines = wrapText(row.nombre)

          const labelY = y + rowHeight / 2 - (lines.length - 1) * 7

          const label = lines
            .map(
              (line, j) => `

                <tspan
                    x="${left - 12}"
                    dy="${j === 0 ? 0 : 15}"
                >
                    ${esc(line)}
                </tspan>

            `,
            )
            .join('')

          const total = row.total_transcripciones ?? row.total_dimension ?? 0

          return `

                <g
                    data-chart-id="${esc(row[idKey])}"
                    role="button"
                    tabindex="0"
                    aria-pressed="${active}"
                    aria-label="${esc(row.nombre)}: ${formatPct(percentage)}"
                    style="cursor:pointer;"
                >

                    <title>
                        ${esc(row.nombre)}:
                        ${row.frecuencia} de ${total}
                        (${formatPct(percentage)})
                    </title>

                    <rect
                        x="0"
                        y="${y + 3}"
                        width="${width}"
                        height="${rowHeight - 6}"
                        fill="transparent"
                    />

                    ${
                      active
                        ? `

                        <rect
                            x="2"
                            y="${y + 5}"
                            width="${left - 8}"
                            height="${rowHeight - 10}"
                            rx="5"
                            fill="${COLORS.purpleLight}"
                        />

                    `
                        : ''
                    }

                    <text
                        x="${left - 12}"
                        y="${labelY}"
                        text-anchor="end"
                        fill="${COLORS.purpleDark}"
                        font-size="12"
                        font-weight="${active ? 700 : 400}"
                    >
                        ${label}
                    </text>

                    <rect
                        x="${left}"
                        y="${barY}"
                        width="${identifiedWidth}"
                        height="${barHeight}"
                        fill="${barColor}"
                    />

                    <rect
                        x="${left + identifiedWidth}"
                        y="${barY}"
                        width="${remainingWidth}"
                        height="${barHeight}"
                        fill="${COLORS.gray}"
                    />

                    ${
                      percentage >= 10
                        ? `

                        <text
                            x="${left + identifiedWidth / 2}"
                            y="${barY + 19}"
                            text-anchor="middle"
                            font-size="12"
                            font-weight="700"
                            fill="${color === COLORS.yellow ? '#463613' : '#ffffff'}"
                        >
                            ${formatPct(percentage)}
                        </text>

                    `
                        : ''
                    }

                    ${
                      remaining >= 10
                        ? `

                        <text
                            x="${left + identifiedWidth + remainingWidth / 2}"
                            y="${barY + 19}"
                            text-anchor="middle"
                            font-size="12"
                            fill="#524d59"
                        >
                            ${formatPct(remaining)}
                        </text>

                    `
                        : ''
                    }

                </g>

            `
        })
        .join('')

      el.style.height = 'auto'

      el.innerHTML = `

            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 ${width} ${height}"
                width="100%"
                style="display:block;height:auto;overflow:visible;font-family:inherit;"
                aria-label="Gráfico de porcentajes"
            >

                <circle
                    cx="220"
                    cy="25"
                    r="6"
                    fill="${color}"
                />

                <text
                    x="232"
                    y="29"
                    font-size="13"
                    fill="#625c6b"
                >
                    Identificada
                </text>

                <circle
                    cx="350"
                    cy="25"
                    r="6"
                    fill="${COLORS.gray}"
                />

                <text
                    x="362"
                    y="29"
                    font-size="13"
                    fill="#625c6b"
                >
                    No identificada
                </text>

                ${grid}

                ${bars}

            </svg>

        `

      el.querySelectorAll('[data-chart-id]')

        .forEach((item) => {
          function select() {
            onSelect(item.dataset.chartId)
          }

          item.addEventListener('click', select)

          item.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()

              select()
            }
          })
        })
    }

    /* =====================================================
       GRÁFICO DE DIMENSIONES
    ===================================================== */

    function drawDimensions() {
      const el = document.getElementById('av2-dim-chart')

      if (!el) return

      const rows = getDimensions()

      if (!rows.length) {
        el.style.height = 'auto'

        el.innerHTML = `
                <p class="rv2-empty">
                    No se identificaron dimensiones.
                </p>
            `

        return
      }

      drawChart(
        el,

        rows,

        COLORS.purple,

        selectedDimension,

        'id_dimension',

        (id) => {
          selectedDimension = id

          selectedSubdimension = null

          drawDimensions()

          drawSubdimensions()

          renderTestimonies()
        },
      )
    }

    /* =====================================================
       GRÁFICO DE SUBDIMENSIONES
    ===================================================== */

    function drawSubdimensions() {
      const el = document.getElementById('av2-subdim-chart')

      const title = document.getElementById('av2-subdimension-title')

      if (!el || !title) return

      title.textContent = selectedDimension ? getDimensionName(selectedDimension) : ''

      const rows = getSubdimensions()

      if (!rows.length) {
        el.style.height = 'auto'

        el.innerHTML = `

                <p class="rv2-empty">
                    No se identificaron aportes
                    asociados a esta dimensión.
                </p>

            `

        return
      }

      drawChart(
        el,

        rows,

        COLORS.yellow,

        selectedSubdimension,

        'id_subdimension',

        (id) => {
          selectedSubdimension = selectedSubdimension === id ? null : id

          drawSubdimensions()

          renderTestimonies()
        },
      )
    }

    /* =====================================================
       TESTIMONIOS ASOCIADOS
    ===================================================== */

    function renderTestimonies() {
      const list = document.getElementById('av2-testimony-list')

      const filter = document.getElementById('av2-testimony-filter')

      if (!list || !filter) return

      const ids = new Set(
        data.clasificaciones

          .filter(
            (c) =>
              c.id_dimension === selectedDimension &&
              (!selectedSubdimension || c.id_subdimension === selectedSubdimension),
          )

          .map((c) => String(c.id_transcripcion)),
      )

      const testimonies = data.transcripciones.filter((t) => ids.has(String(t.id_transcripcion)))

      const dimensionName = selectedDimension
        ? getDimensionName(selectedDimension)
        : 'Sin dimensión identificada'

      filter.innerHTML = `

            <p>

                <strong>
                    ${esc(dimensionName)}
                </strong>

                ${
                  selectedSubdimension ? ` · ${esc(getSubdimensionName(selectedSubdimension))}` : ''
                }

            </p>

            <span>
                ${testimonies.length}
                respuestas asociadas
            </span>

        `

      if (!testimonies.length) {
        list.innerHTML = `

                <p class="rv2-empty">
                    No se encontraron testimonios
                    asociados a esta selección.
                </p>

            `

        return
      }

      list.innerHTML = testimonies
        .map(
          (t) => `

            <article class="rv2-testimony">

                <span class="rv2-testimony-id">

                    Docente · ${esc(t.id_transcripcion)}

                </span>

                <p>
                    “${esc(t.transcripcion)}”
                </p>

            </article>

        `,
        )
        .join('')
    }

    /* =====================================================
       ESTILOS COMPLEMENTARIOS
    ===================================================== */

    /* =====================================================
       INICIALIZACIÓN
    ===================================================== */

    render()
  })
  ;(() => {
    const instrumentos = {
      cartografia: {
        boton: document.getElementById('btn-cartografia'),

        panel: document.getElementById('instrumento-cartografia'),

        titulo: 'Cartografía del recorrido',

        descripcion:
          'Exploración de las experiencias de participación desde las dimensiones de la investigación.',
      },

      trayectoria: {
        boton: document.getElementById('btn-trayectoria'),

        panel: document.getElementById('instrumento-trayectoria'),

        titulo: 'Mapa de trayectoria',

        descripcion:
          'Exploración de las experiencias, aprendizajes y propuestas colectivas de los docentes.',
      },

      aportes: {
        boton: document.getElementById('btn-aportes'),

        panel: document.getElementById('instrumento-aportes'),

        titulo: 'Aportes a la formación',

        descripcion:
          'Exploración de los aportes percibidos por los docentes en la formación académica y ciudadana de los estudiantes.',
      },

      recomendaciones: {
        boton: document.getElementById('btn-recomendaciones'),

        panel: document.getElementById('instrumento-recomendaciones'),

        titulo: 'Recomendaciones de los docentes',

        descripcion:
          'Propuestas para fortalecer la experiencia pedagógica y cultural de Clases de Película y sus aportes a los estudiantes.',
      },
    }

    const titulo = document.getElementById('instrumento-titulo')

    const descripcion = document.getElementById('instrumento-descripcion')

    function seleccionarInstrumento(nombre) {
      const seleccionado = instrumentos[nombre]

      if (!seleccionado) return

      Object.entries(instrumentos).forEach(([clave, instrumento]) => {
        const activo = clave === nombre

        instrumento.panel.hidden = !activo

        instrumento.boton.classList.toggle('is-active', activo)

        instrumento.boton.setAttribute('aria-pressed', String(activo))
      })

      titulo.textContent = seleccionado.titulo

      descripcion.textContent = seleccionado.descripcion

      /* ACTUALIZACIÓN DE LOS GRÁFICOS */

      scope.requestAnimationFrame(() => {
        window.dispatchEvent(new Event('resize'))
      })

      scope.setTimeout(() => {
        window.dispatchEvent(new Event('resize'))
      }, 150)
    }

    Object.entries(instrumentos).forEach(([nombre, instrumento]) => {
      instrumento.boton.addEventListener('click', () => seleccionarInstrumento(nombre))
    })
  })()

  scope.start()
  return scope.dispose
}
