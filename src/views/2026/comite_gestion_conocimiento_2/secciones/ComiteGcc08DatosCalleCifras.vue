<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import DatosContador from '../../../divulgacion/datos_a_la_calle/DatosContador.vue'
import { number, useDatosCalle } from '../composables/useDatosCalle.js'
import '../styles/datosCalle.css'

const route = useRoute()
// Cifra fija del informe 2026; no se calcula a partir de las respuestas por encuentro.
const participations2026 = 6627
const { data, summary, loading, error, load } = useDatosCalle()
const metrics = computed(() =>
  summary.value
    ? [
        {
          value: summary.value.measuredEvents.length,
          label: 'eventos con resultados',
          icon: 'bi-geo-alt',
          tone: 'green',
        },
        {
          value: summary.value.questions,
          label: 'preguntas distintas con cantidades',
          icon: 'bi-chat-square-quote',
          tone: 'yellow',
        },
        {
          value: participations2026,
          label: 'participaciones de la ciudadanía en 2026',
          fixed: true,
          icon: 'bi-chat-dots',
          tone: 'blue',
        },
      ]
    : [],
)
const dateLabel = (value) =>
  value
    ? new Intl.DateTimeFormat('es-CO', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(value + 'T00:00:00Z'))
    : 'Fecha por precisar'
</script>

<template>
  <section
    class="gcc-calle gcc-calle-reach"
    aria-labelledby="gcc-calle-reach-title"
    :aria-busy="loading"
  >
    <header class="gcc-calle__heading">
      <div>
        <p class="gcc-calle__eyebrow">¿Qué hicimos? · Datos a la calle en cifras</p>
        <h1 id="gcc-calle-reach-title">Datos a la Calle en 2026</h1>
      </div>
      <span class="gcc-calle__page" aria-label="Diapositiva 4 de 5 de Datos a la Calle"
        >04 / 05</span
      >
    </header>
    <p v-if="loading" class="gcc-calle__state" role="status">Cargando el balance de 2026…</p>
    <div v-else-if="error" class="gcc-calle__state" role="alert">
      <p>{{ error }}</p>
      <button class="gcc-calle__button" type="button" @click="load">Volver a intentar</button>
    </div>
    <template v-else-if="summary">
      <dl class="gcc-calle-reach__metrics" aria-label="Indicadores de Datos a la Calle en 2026">
        <div
          v-for="metric in metrics"
          :key="metric.label"
          :class="'gcc-calle-reach__metric--' + metric.tone"
        >
          <dt><i :class="['bi', metric.icon]" aria-hidden="true"></i>{{ metric.label }}</dt>
          <dd>
            <template v-if="metric.fixed">{{ number(metric.value) }}</template>
            <DatosContador v-else :value="metric.value" />
          </dd>
        </div>
      </dl>

      <footer class="gcc-calle__footer">
        <RouterLink :to="{ path: route.path, query: { ...route.query, seccion: 'datos-calle' } }"
          >← La estrategia</RouterLink
        >
        <a :href="data.fuente.url" target="_blank" rel="noopener noreferrer"
          >Registro fuente · corte {{ dateLabel(data.fecha_consulta) }} ↗</a
        >
        <RouterLink :to="{ path: route.path, query: { ...route.query, seccion: 'operacion' } }"
          >Operación de Analítica →</RouterLink
        >
      </footer>

    </template>
  </section>
</template>

<style scoped>
.gcc-calle-reach {
  gap: clamp(0.75rem, 1.7svh, 1.25rem);
}
.gcc-calle-reach__metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  margin: 0;
}
.gcc-calle-reach__metrics > div {
  display: flex;
  flex-direction: column;
  position: relative;
  padding: 0.9rem 1.25rem;
  border: 1px solid rgb(67 67 66 / 8%);
  border-radius: 0.8rem;
}
.gcc-calle-reach__metrics dt {
  padding-right: 2rem;
  font-size: clamp(0.875rem, 1.25cqw, 1.125rem);
  font-weight: 800;
  line-height: 1.25;
}
.gcc-calle-reach__metrics dt i {
  position: absolute;
  top: 1rem;
  right: 1.1rem;
  font-size: 1.4rem;
}
.gcc-calle-reach__metrics dd {
  order: -1;
  margin: 0 0 0.2rem;
  font-size: clamp(2.75rem, 4.8cqw, 4.5rem);
  font-weight: 1000;
  letter-spacing: -0.045em;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.gcc-calle-reach__metric--green {
  background: var(--gcc-green-soft);
}
.gcc-calle-reach__metric--green dd,
.gcc-calle-reach__metric--green i {
  color: var(--gcc-green-dark);
}
.gcc-calle-reach__metric--yellow {
  background: #f6e4ae;
}
.gcc-calle-reach__metric--yellow dd,
.gcc-calle-reach__metric--yellow i {
  color: #755600;
}
.gcc-calle-reach__metric--blue {
  background: #e1ecee;
}
.gcc-calle-reach__metric--blue dd,
.gcc-calle-reach__metric--blue i {
  color: #256b83;
}
@container (max-width: 650px) {
  .gcc-calle-reach__metrics {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
