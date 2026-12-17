<script setup>
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import DatosContador from '../../../divulgacion/datos_a_la_calle/DatosContador.vue'
import { number, useDatosCalle } from '../composables/useDatosCalle.js'
import '../styles/datosCalle.css'

const route = useRoute()
const { data, summary, loading, error, load } = useDatosCalle()
const dialog = ref(null)
const selectedId = ref(null)
const selectedEvent = computed(() =>
  summary.value?.events.find((event) => event.id === selectedId.value),
)
const largest = computed(() =>
  Math.max(1, ...(summary.value?.measuredEvents.map((event) => event.total) ?? [])),
)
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
          value: summary.value.responses,
          label: 'respuestas registradas',
          icon: 'bi-chat-dots',
          tone: 'blue',
        },
      ]
    : [],
)
const eventName = (event) => event.nombre.replace(/\s*\(opcional\)\s*$/, '')
const dateLabel = (value) =>
  value
    ? new Intl.DateTimeFormat('es-CO', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(value + 'T00:00:00Z'))
    : 'Fecha por precisar'
async function openEvent(event) {
  selectedId.value = event.id
  await nextTick()
  dialog.value.showModal()
}
function closeOnBackdrop(event) {
  if (event.target !== dialog.value) return
  const bounds = dialog.value.getBoundingClientRect()
  if (
    event.clientX < bounds.left ||
    event.clientX > bounds.right ||
    event.clientY < bounds.top ||
    event.clientY > bounds.bottom
  )
    dialog.value.close()
}
onBeforeUnmount(() => dialog.value?.close())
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
      <span class="gcc-calle__page" aria-label="Diapositiva 4 de 4 de Datos a la Calle"
        >04 / 04</span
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
          <dd><DatosContador :value="metric.value" /></dd>
        </div>
      </dl>

      <div class="gcc-calle-reach__body">
        <section class="gcc-calle-reach__events" aria-labelledby="gcc-calle-events-title">
          <div class="gcc-calle-reach__subheading">
            <h2 id="gcc-calle-events-title">Respuestas por encuentro</h2>
            <button
              class="gcc-calle-reach__link"
              type="button"
              @click="openEvent(summary.events[0])"
            >
              Ver los {{ summary.events.length }} eventos ↗
            </button>
          </div>
          <p v-if="!summary.measuredEvents.length">
            No hay respuestas cuantificadas en este corte.
          </p>
          <ol>
            <li v-for="event in summary.measuredEvents" :key="event.id">
              <button
                type="button"
                :aria-label="
                  'Ver preguntas de ' +
                  eventName(event) +
                  ': ' +
                  number(event.total) +
                  ' respuestas'
                "
                @click="openEvent(event)"
              >
                <span class="gcc-calle-reach__event-heading"
                  ><span>{{ eventName(event) }}</span
                  ><strong
                    >{{ number(event.total) }}
                    <i class="bi bi-arrow-up-right" aria-hidden="true"></i></strong
                ></span>
                <span class="gcc-calle-reach__bar" aria-hidden="true"
                  ><span :style="{ width: (event.total / largest) * 100 + '%' }"></span
                ></span>
              </button>
            </li>
          </ol>
          <p class="gcc-calle-reach__hint">
            Selecciona un encuentro para explorar sus preguntas y respuestas.
          </p>
        </section>

        <aside class="gcc-calle-reach__stories" aria-label="Otros indicadores del registro">
          <div class="gcc-calle-reach__applications">
            <i class="bi bi-arrow-repeat" aria-hidden="true"></i>
            <p>
              <strong><DatosContador :value="summary.applications" /></strong> aplicaciones de
              preguntas con resultados
            </p>
            <small>Una misma pregunta puede recorrer varios encuentros.</small>
          </div>
          <div
            v-if="
              summary.conversations?.cantidad_participaciones !== null &&
              summary.conversations?.cantidad_participaciones !== undefined
            "
            class="gcc-calle-reach__conversations"
          >
            <p class="gcc-calle__eyebrow">Conversaciones no convencionales</p>
            <strong
              ><DatosContador :value="summary.conversations.cantidad_participaciones"
            /></strong>
            <p>participaciones registradas</p>
            <small>Registro independiente del total de respuestas por pregunta.</small>
          </div>
        </aside>
      </div>

      <p class="gcc-calle-reach__scope">
        <i class="bi bi-info-circle" aria-hidden="true"></i>
        <span
          >Respuestas disponibles; algunas sumas son parciales. No equivalen a personas únicas.
          <strong v-if="summary.pending"
            >{{ summary.pending }} aplicaciones de preguntas activas pendientes de
            cuantificar.</strong
          >
        </span>
      </p>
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

      <dialog
        ref="dialog"
        class="gcc-calle__dialog gcc-calle-reach__dialog"
        aria-labelledby="gcc-calle-dialog-title"
        @click="closeOnBackdrop"
      >
        <header class="gcc-calle__dialog-header">
          <h2 id="gcc-calle-dialog-title">El recorrido, encuentro a encuentro</h2>
          <button class="gcc-calle__button" type="button" autofocus @click="dialog.close()">
            Cerrar ×
          </button>
        </header>
        <div class="gcc-calle-reach__detail-layout">
          <nav aria-label="Elegir un evento de Datos a la Calle">
            <button
              v-for="event in summary.events"
              :key="event.id"
              type="button"
              :aria-pressed="selectedId === event.id"
              @click="selectedId = event.id"
            >
              <span>{{ eventName(event) }}</span>
              <small>{{
                event.total === null
                  ? 'Sin respuestas cuantificadas'
                  : number(event.total) + ' respuestas'
              }}</small>
            </button>
          </nav>
          <section
            v-if="selectedEvent"
            class="gcc-calle-reach__detail"
            aria-label="Preguntas del encuentro"
          >
            <p class="gcc-calle__eyebrow">{{ dateLabel(selectedEvent.fecha_inicio) }}</p>
            <h3>{{ eventName(selectedEvent) }}</h3>
            <p v-if="selectedEvent.total !== null">
              <strong>{{ number(selectedEvent.total) }}</strong> respuestas disponibles ·
              {{ selectedEvent.measuredQuestions }} preguntas con cantidades.
            </p>
            <p v-else>
              Este evento no tiene respuestas cuantificadas por pregunta en el corte disponible.
            </p>
            <p v-if="selectedEvent.cantidad_participaciones !== null">
              Participaciones registradas por el evento:
              <strong>{{ number(selectedEvent.cantidad_participaciones) }}</strong
              >. Este campo se conserva separado de las respuestas.
            </p>
            <details
              v-for="question in selectedEvent.questions"
              :key="selectedEvent.id + ':' + question.id"
              class="gcc-calle-reach__question"
            >
              <summary>
                {{ question.titulo
                }}<span>{{
                  question.measured ? number(question.total) + ' respuestas' : 'Por cuantificar'
                }}</span>
              </summary>
              <template v-if="question.measured">
                <p v-if="question.partial" class="gcc-calle-reach__partial">
                  Conteo parcial: hay opciones sin dato.
                </p>
                <ul>
                  <li v-for="option in question.opciones" :key="option.id">
                    <span>{{ option.texto }}</span
                    ><strong>{{
                      option.cantidad === null ? 'Sin dato' : number(option.cantidad)
                    }}</strong>
                  </li>
                </ul>
              </template>
              <p v-else>Las cantidades de esta pregunta están pendientes de registrar.</p>
            </details>
            <p v-if="!selectedEvent.questions.length" class="gcc-calle-reach__partial">
              No hay aplicaciones de preguntas activas asociadas a este evento en el corte.
            </p>
          </section>
        </div>
      </dialog>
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
.gcc-calle-reach__body {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: clamp(1.25rem, 2.5cqw, 2.5rem);
}
.gcc-calle-reach__subheading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.4rem 1rem;
  margin-bottom: 0.25rem;
}
.gcc-calle-reach__subheading h2 {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 900;
}
.gcc-calle-reach__link {
  padding: 0.25rem 0;
  border: 0;
  background: transparent;
  color: var(--calle-accent);
  font: inherit;
  font-size: 0.75rem;
  font-weight: 800;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}
.gcc-calle-reach__events ol {
  margin: 0;
  padding: 0;
  list-style: none;
}
.gcc-calle-reach__events li > button {
  display: block;
  width: 100%;
  padding: 0.6rem 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.gcc-calle-reach__event-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.9375rem;
  font-weight: 800;
}
.gcc-calle-reach__event-heading strong {
  color: var(--calle-accent);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.gcc-calle-reach__event-heading i {
  margin-left: 0.25rem;
  font-size: 0.7rem;
}
.gcc-calle-reach__bar {
  display: block;
  overflow: hidden;
  height: 0.4rem;
  margin-top: 0.4rem;
  border-radius: 1rem;
  background: rgb(var(--gcc-green-rgb) / 8%);
}
.gcc-calle-reach__bar > span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--gcc-green);
}
.gcc-calle-reach__events li:nth-child(even) .gcc-calle-reach__bar > span {
  background: #b37c00;
}
.gcc-calle-reach__events li > button:hover .gcc-calle-reach__event-heading > span {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.gcc-calle-reach__hint {
  margin: 0.2rem 0 0;
  color: #64615e;
  font-size: 0.6875rem;
}
.gcc-calle-reach__stories {
  display: grid;
  align-content: start;
  gap: 0.75rem;
}
.gcc-calle-reach__applications {
  position: relative;
  padding: 0.75rem 1rem;
  border-left: 2px solid var(--gcc-green);
}
.gcc-calle-reach__applications > i {
  position: absolute;
  right: 0.75rem;
  top: 0.75rem;
  color: var(--calle-accent);
}
.gcc-calle-reach__applications p {
  max-width: 90%;
  margin: 0;
  font-size: 0.875rem;
  font-weight: 800;
}
.gcc-calle-reach__applications strong {
  margin-right: 0.3rem;
  color: var(--calle-accent);
  font-size: 1.75rem;
  font-weight: 1000;
  line-height: 1;
}
.gcc-calle-reach__stories small {
  display: block;
  margin-top: 0.35rem;
  color: #64615e;
  font-size: 0.75rem;
  line-height: 1.35;
}
.gcc-calle-reach__conversations {
  padding: 0.9rem 1rem;
  border: 1px solid rgb(67 67 66 / 10%);
  border-radius: 0.75rem;
  background: rgb(255 255 255 / 40%);
}
.gcc-calle-reach__conversations > strong {
  color: #256b83;
  font-size: clamp(2rem, 3.3cqw, 3rem);
  font-weight: 1000;
  letter-spacing: -0.035em;
  line-height: 1.05;
}
.gcc-calle-reach__conversations > p:not(.gcc-calle__eyebrow) {
  margin: 0.2rem 0 0;
  font-size: 0.875rem;
  font-weight: 800;
}
.gcc-calle-reach__scope {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  margin: 0;
  color: #64615e;
  font-size: 0.75rem;
  line-height: 1.4;
}
.gcc-calle-reach__scope i {
  color: var(--calle-accent);
}
.gcc-calle-reach__scope strong {
  font-weight: 800;
}
.gcc-calle-reach__detail-layout {
  display: grid;
  grid-template-columns: minmax(12rem, 25%) minmax(0, 1fr);
  gap: 1.5rem;
}
.gcc-calle-reach__detail-layout nav {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.gcc-calle-reach__detail-layout nav button {
  padding: 0.65rem;
  border: 1px solid transparent;
  border-radius: 0.5rem;
  background: rgb(255 255 255 / 45%);
  color: inherit;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 800;
  text-align: left;
  cursor: pointer;
}
.gcc-calle-reach__detail-layout nav button[aria-pressed='true'] {
  border-color: var(--calle-accent);
  background: var(--gcc-green-soft);
}
.gcc-calle-reach__detail-layout nav small {
  display: block;
  margin-top: 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
}
.gcc-calle-reach__detail {
  min-width: 0;
}
.gcc-calle-reach__detail h3 {
  margin: 0 0 0.75rem;
  font-size: 1.5rem;
  font-weight: 1000;
}
.gcc-calle-reach__detail > p {
  font-size: 0.875rem;
  line-height: 1.5;
}
.gcc-calle-reach__question {
  padding: 0.8rem 0;
  border-top: 1px solid rgb(67 67 66 / 15%);
}
.gcc-calle-reach__question summary {
  cursor: pointer;
  font-size: 0.9375rem;
  font-weight: 800;
}
.gcc-calle-reach__question summary > span {
  display: block;
  margin: 0.35rem 0 0 1rem;
  color: var(--calle-accent);
  font-size: 0.75rem;
}
.gcc-calle-reach__question ul {
  display: grid;
  gap: 0.5rem;
  padding: 0;
  margin: 1rem 0 0;
  list-style: none;
}
.gcc-calle-reach__question li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 0.35rem;
  border-bottom: 1px solid rgb(67 67 66 / 8%);
  font-size: 0.8125rem;
}
.gcc-calle-reach__question li strong {
  flex-shrink: 0;
}
.gcc-calle-reach__partial,
.gcc-calle-reach__question > p {
  margin: 0.6rem 0;
  color: #64615e;
  font-size: 0.8125rem;
}
@container (max-width: 750px) {
  .gcc-calle-reach__body {
    grid-template-columns: minmax(0, 1fr);
  }
  .gcc-calle-reach__stories {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@container (max-width: 520px) {
  .gcc-calle-reach__metrics {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.75rem;
  }
  .gcc-calle-reach__metrics dd {
    font-size: 3rem;
  }
  .gcc-calle-reach__stories,
  .gcc-calle-reach__detail-layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .gcc-calle-reach__detail-layout nav {
    max-height: 13rem;
    overflow-y: auto;
  }
}
</style>
