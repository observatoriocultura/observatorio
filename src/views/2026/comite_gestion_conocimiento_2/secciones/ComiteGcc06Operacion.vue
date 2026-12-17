<template>
  <section class="gcc-operation" aria-labelledby="gcc-operation-title">
    <header class="gcc-operation__heading">
      <p>¿Qué hicimos? · Operación de Analítica en 2026</p>
      <h1 id="gcc-operation-title">Operación de Analítica en 2026</h1>
    </header>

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

    <footer class="gcc-operation__footer">
      <span>Equipo de Analítica · Balance de operación 2026</span>
      <a :href="sourceUrl" target="_blank" rel="noopener noreferrer">
        Fuente de los indicadores <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
      </a>
    </footer>
  </section>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const sourceUrl =
  'https://docs.google.com/spreadsheets/d/1qMu_Qq88fB_Wf_3xZdrxA0z_a4CwQP3EjdUmAzoh1bM/edit?gid=2102022508#gid=2102022508'

// Datos de la columna 2026 de la hoja operacion_mediciones.
const metrics = [
  {
    id: 'encuestas',
    label: 'Encuestas efectivas aplicadas',
    value: 66205,
    icon: 'bi-person-check',
    color: 'var(--gcc-green-dark)',
    featured: true,
    note: 'Personas consultadas',
  },
  {
    id: 'asistencias',
    label: 'Asistencias a festivales al parque',
    value: 872044,
    icon: 'bi-people',
    color: '#256b83',
    featured: true,
    note: 'Ingresos contabilizados a los festivales',
  },
  {
    id: 'instrumentos',
    label: 'Instrumentos de recolección diseñados',
    value: 114,
    icon: 'bi-clipboard-check',
    color: 'var(--gcc-green-deep)',
  },
  {
    id: 'conteos',
    label: 'Operativos de conteo en eventos masivos culturales',
    value: 8,
    icon: 'bi-123',
    color: '#a45b32',
  },
  {
    id: 'observaciones',
    label: 'Ejercicios de observación de comportamientos ciudadanos',
    value: 5,
    icon: 'bi-eye',
    color: 'var(--gcc-green-strong)',
  },
  {
    id: 'registros',
    label: 'Registros con información recolectada',
    value: 1409,
    icon: 'bi-database',
    color: '#546c83',
    pending: true,
    note: 'Pendiente de confirmación',
  },
]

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

onMounted(() => {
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
  cancelAnimationFrame(frameId)
  motionPreference?.removeEventListener('change', handleMotionChange)
})
</script>

<style scoped>
.gcc-operation {
  --operation-accent: var(--gcc-green-dark);

  display: flex;
  flex-direction: column;
  justify-content: center;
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

.gcc-operation__metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(0.75rem, 1.3cqw, 1.25rem);
  margin: 0;
}

.gcc-operation__card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: clamp(1rem, 1.6cqw, 1.5rem);
  border: 1px solid rgb(var(--gcc-green-dark-rgb) / 14%);
  border-radius: 1rem;
  background: rgb(255 255 255 / 44%);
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
  top: 1rem;
  right: 1rem;
  display: grid;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 0.7rem;
  background: color-mix(in srgb, var(--metric-color) 9%, transparent);
  color: var(--metric-color);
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
  font-size: clamp(2.75rem, 4cqw, 4rem);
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

.gcc-operation__card--featured {
  grid-column: span 2;
  background: linear-gradient(115deg, var(--gcc-green-soft), var(--gcc-green-surface));
}

.gcc-operation__card--featured dd > span:not(.visually-hidden) {
  font-size: clamp(3rem, 6.7cqw, 6rem);
}

.gcc-operation__card--featured dt > span {
  font-size: clamp(1rem, 1.55cqw, 1.375rem);
}

.gcc-operation__card--pending {
  border-style: dashed;
}

.gcc-operation__card--pending small {
  color: var(--operation-accent);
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
  }

  .gcc-operation__card--featured dd > span:not(.visually-hidden) {
    font-size: 3.25rem;
  }
}
</style>
