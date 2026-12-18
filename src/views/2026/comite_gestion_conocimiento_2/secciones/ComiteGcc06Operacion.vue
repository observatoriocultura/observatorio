<template>
  <section class="gcc-operation" aria-labelledby="gcc-operation-title">
    <header class="gcc-operation__heading">
      <p>¿Qué hicimos? · Operación de Analítica en 2026</p>
      <h1 id="gcc-operation-title">Operación de Analítica en 2026</h1>
    </header>

    <p v-if="loadError" role="alert">{{ loadError }}</p>
    <p v-else-if="loading" role="status">Cargando indicadores...</p>
    <div class="gcc-operation__workspace">
      <dl class="gcc-operation__metrics" aria-label="Indicadores de operación de 2026">
        <div
          v-for="(metric, index) in metrics"
          :key="metric.id"
          class="gcc-operation__card"
          :style="{ '--metric-color': metric.color }"
          :class="{
            'gcc-operation__card--featured': metric.featured,
            'gcc-operation__card--pending': metric.pending,
          }"
        >
          <dt>
            <i :class="['bi', metric.icon]" aria-hidden="true"></i>
            <span>{{ metric.label }}</span>
          </dt>
          <dd>
            <span aria-hidden="true">{{ formatNumber(values[index]) }}</span>
            <span class="visually-hidden">{{ formatNumber(metric.value) }}</span>
            <small v-if="metric.note">{{ metric.note }}</small>
          </dd>
        </div>
      </dl>
      <div
        class="gcc-operation__photos"
        role="group"
        aria-label="Fotografías del equipo de Analítica"
      >
        <div
          class="gcc-operation__photo-backdrop"
          :style="{ backgroundImage: 'url(' + photos[photoIndex] + ')' }"
          aria-hidden="true"
        ></div>
        <img
          v-for="(photo, index) in photos"
          :key="photo"
          :src="photo"
          class="gcc-operation__photo"
          :class="{ 'is-active': index === photoIndex }"
          :aria-hidden="index !== photoIndex"
          alt="Equipo de Analítica en trabajo de campo"
          decoding="async"
        />
      </div>
    </div>

    <footer class="gcc-operation__footer">
      <span>Equipo de Analítica · Balance de operación 2026</span>
      <a :href="sourceUrl" target="_blank" rel="noopener noreferrer">
        Fuente de los indicadores <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
      </a>
    </footer>
  </section>
</template>

<script setup>
import { onMounted, onUnmounted, reactive, ref } from 'vue'

const photoDirectory =
  import.meta.env.BASE_URL +
  'content/2026/comite_gestion_conocimiento_2/images/operaciones_mediciones/'
const photos = Array.from(
  { length: 7 },
  (_, index) => photoDirectory + 'operaciones-' + String(index + 1).padStart(2, '0') + '.jpg',
)
const photoIndex = ref(0)
let photoTimer
onMounted(() => {
  photoTimer = setInterval(() => {
    photoIndex.value = (photoIndex.value + 1) % photos.length
  }, 2000)
})

const sourceUrl = ref('')
const loading = ref(true)
const loadError = ref('')
const controller = new AbortController()

// La presentación se mantiene aquí; los valores se leen del JSON local.
const metricDefinitions = [
  {
    id: 'encuestas',
    variable: 'encuestas_efectivas_aplicadas_personas',
    label: 'Encuestas efectivas aplicadas',
    icon: 'bi-person-check',
    color: 'var(--gcc-green-dark)',
    featured: true,
    note: 'Personas consultadas',
  },
  {
    id: 'asistencias',
    variable: 'asistencias_festivales_al_parque',
    label: 'Asistencias a festivales al parque',
    icon: 'bi-people',
    color: '#256b83',
    featured: true,
    note: 'Ingresos contabilizados a los festivales',
  },
  {
    id: 'instrumentos',
    variable: 'encuestas',
    label: 'Instrumentos de recolección diseñados',
    icon: 'bi-clipboard-check',
    color: 'var(--gcc-green-deep)',
  },
  {
    id: 'conteos',
    variable: 'conteos',
    label: 'Operativos de conteo en eventos masivos culturales',
    icon: 'bi-123',
    color: '#a45b32',
  },
  {
    id: 'observaciones',
    variable: 'observaciones',
    label: 'Ejercicios de observación de comportamientos ciudadanos',
    icon: 'bi-eye',
    color: 'var(--gcc-green-strong)',
  },
  {
    id: 'registros',
    variable: 'registros_informacion_recolectada',
    label: 'Registros con información recolectada',
    icon: 'bi-database',
    color: '#546c83',
  },
]

const metrics = reactive([])

const formatter = new Intl.NumberFormat('es-CO')
const formatNumber = (value) => formatter.format(value)
const values = ref(metrics.map((metric) => (metric.pending ? metric.value : 0)))
let frameId
let motionPreference
const finishAnimation = () => {
  cancelAnimationFrame(frameId)
  values.value = metrics.map((metric) => metric.value)
}
const handleMotionChange = (event) => {
  if (event.matches) finishAnimation()
}

onMounted(async () => {
  try {
    const response = await fetch(
      import.meta.env.BASE_URL + 'content/2026/comite_gestion_conocimiento_2/data/operacion_mediciones.json',
      { signal: controller.signal },
    )
    if (!response.ok) throw new Error('No se pudieron cargar los indicadores')
    const data = await response.json()
    const indicators = new Map(data.indicadores.map((item) => [item.variable, item]))
    const loadedMetrics = metricDefinitions.map((metric) => {
      const indicator = indicators.get(metric.variable)
      if (!Number.isSafeInteger(indicator?.valor) || indicator.valor < 0) {
        throw new Error('Indicador ausente o no válido: ' + metric.variable)
      }
      return { ...metric, value: indicator.valor, note: indicator.notas || metric.note }
    })
    if (controller.signal.aborted) return
    metrics.push(...loadedMetrics)
    sourceUrl.value = data.fuente
    values.value = metrics.map(() => 0)
  } catch (error) {
    if (error.name !== 'AbortError') loadError.value = 'No se pudieron cargar los indicadores de operación.'
    return
  } finally {
    loading.value = false
  }
  motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
  motionPreference.addEventListener('change', handleMotionChange)
  if (motionPreference.matches) {
    finishAnimation()
    return
  }

  let startedAt
  const animate = (timestamp) => {
    startedAt ??= timestamp
    const progress = Math.min((timestamp - startedAt) / 1600, 1)
    const eased = 1 - (1 - progress) ** 3
    values.value = metrics.map((metric) =>
      metric.pending ? metric.value : Math.round(metric.value * eased),
    )
    if (progress < 1) frameId = requestAnimationFrame(animate)
  }
  frameId = requestAnimationFrame(animate)
})

onUnmounted(() => {
  controller.abort()
  clearInterval(photoTimer)
  cancelAnimationFrame(frameId)
  motionPreference?.removeEventListener('change', handleMotionChange)
})
</script>

<style scoped>
.gcc-operation {
  --operation-accent: var(--gcc-ink);

  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: var(--gcc-section-gap);
  min-height: var(--gcc-slide-height, 100svh);
  padding: var(--gcc-slide-padding-y) var(--gcc-slide-padding-x);
}

.gcc-operation__heading p {
  margin: 0 0 0.4rem;
  color: var(--operation-accent);
  font-size: 0.875rem;
  font-weight: 800;
}

.gcc-operation__heading h1 {
  margin: 0;
  font-size: var(--gcc-title-size);
  font-weight: 1000;
  letter-spacing: -0.035em;
  line-height: 1.1;
  text-wrap: balance;
}

.gcc-operation__workspace {
  display: grid;
  grid-template-columns: minmax(0, 65fr) minmax(0, 35fr);
  gap: clamp(1rem, 2cqw, 2rem);
  flex: 1;
  min-height: clamp(26rem, calc(100svh - 13rem), 43rem);
}
.gcc-operation__metrics {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: repeat(3, minmax(min-content, 1fr));
  gap: clamp(0.75rem, 2svh, 1.5rem) 1.25rem;
  margin: 0;
}

.gcc-operation__card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  justify-content: center;
  padding: 0.75rem 0.25rem;
}

.gcc-operation__card dt {
  display: contents;
}

.gcc-operation__card dt > span {
  margin-top: 0.5rem;
  font-size: clamp(0.9375rem, 1.25cqw, 1.125rem);
  font-weight: 800;
  line-height: 1.3;
  text-wrap: pretty;
}

.gcc-operation__card dt > i {
  position: absolute;
  top: 0.75rem;
  right: 0.25rem;
  display: grid;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  color: var(--gcc-ink);
  font-size: 1.25rem;
}

.gcc-operation__card dd {
  display: contents;
  margin: 0;
}

.gcc-operation__card dd > span:not(.visually-hidden) {
  order: -1;
  padding-right: 2.5rem;
  color: var(--metric-color);
  font-size: clamp(2.75rem, 4.4cqw, 4rem);
  font-weight: 1000;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.045em;
  line-height: 1.1;
}

.gcc-operation__card small {
  margin-top: 0.4rem;
  color: #64615e;
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1.35;
}

.gcc-operation__card--featured dd > span:not(.visually-hidden) {
  font-size: clamp(3rem, 4.4cqw, 4rem);
}

.gcc-operation__card--featured dt > span {
  font-size: clamp(1rem, 1.25cqw, 1.125rem);
}

.gcc-operation__card--pending small {
  color: #64615e;
}
.gcc-operation__photos {
  position: relative;
  min-width: 0;
  overflow: hidden;
  border-radius: 0.5rem;
  background: #e6e0d9;
}
.gcc-operation__photo-backdrop {
  position: absolute;
  inset: -1.5rem;
  background-size: cover;
  background-position: center;
  filter: blur(18px);
  opacity: 0.55;
}
.gcc-operation__photo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  opacity: 0;
  transition: opacity 350ms ease;
}
.gcc-operation__photo.is-active {
  opacity: 1;
}
@media (prefers-reduced-motion: reduce) {
  .gcc-operation__photo {
    transition: none;
  }
}

.gcc-operation__footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  color: #64615e;
  font-size: 0.75rem;
  font-weight: 600;
}

.gcc-operation__footer a {
  color: var(--operation-accent);
  text-underline-offset: 3px;
}

.gcc-operation__footer a:focus-visible {
  outline: 2px solid var(--operation-accent);
  outline-offset: 4px;
}

@container (max-width: 950px) {
  .gcc-operation__workspace {
    grid-template-columns: minmax(0, 1fr);
    min-height: 0;
  }
  .gcc-operation__photos {
    min-height: 22rem;
  }
  .gcc-operation__metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .gcc-operation__card--featured {
    grid-column: auto;
  }

  .gcc-operation__card--featured dd > span:not(.visually-hidden) {
    font-size: clamp(2.5rem, 6cqw, 4.5rem);
  }
}

@container (max-width: 520px) {
  .gcc-operation {
    justify-content: flex-start;
  }

  .gcc-operation__metrics {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: none;
  }

  .gcc-operation__card--featured dd > span:not(.visually-hidden) {
    font-size: 3.25rem;
  }
}
</style>
