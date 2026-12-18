<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import content from '../../../divulgacion/datos_a_la_calle/locales/es.json'
import '../styles/datosCalle.css'

const route = useRoute()
const active = ref(1)
const text = (number) => content.cycle['text' + String(number).padStart(3, '0')]
const positions = [
  [350, 205],
  [195, 350],
  [350, 495],
  [700, 205],
  [850, 350],
  [700, 495],
]
const steps = positions.map(([x, y], index) => ({
  id: index + 1,
  x,
  y,
  title: text(index * 5 + 1),
  summary: text(index * 5 + 2),
  input: text(index * 5 + 3),
  action: text(index * 5 + 4),
  output: text(index * 5 + 5),
}))
const selected = computed(() => steps[active.value - 1])
const isPlaying = ref(true)
let cycleTimer

function pauseCycle() {
  clearInterval(cycleTimer)
  isPlaying.value = false
}
function resumeCycle() {
  clearInterval(cycleTimer)
  isPlaying.value = true
  cycleTimer = setInterval(() => {
    active.value = (active.value % steps.length) + 1
  }, 4000)
}
function selectStep(id) {
  pauseCycle()
  active.value = id
}
onMounted(resumeCycle)
onBeforeUnmount(() => clearInterval(cycleTimer))
</script>

<template>
  <section class="gcc-calle gcc-method" aria-labelledby="gcc-method-title">
    <header class="gcc-calle__heading">
      <div>
        <p class="gcc-calle__eyebrow">¿Qué hicimos? · Datos a la calle</p>
        <h1 id="gcc-method-title">Intervención y ciclo de aprendizaje</h1>
      </div>
      <span class="gcc-calle__page" aria-label="Diapositiva 1 de 5 de Datos a la Calle"
        >01 / 05</span
      >
    </header>
    <p class="gcc-method__intro">{{ text(34) }}</p>

    <div class="gcc-method__workspace">
      <div>
        <div class="gcc-method__controls">
          <p class="gcc-method__hint">Selecciona una etapa para explorar y pausar el ciclo.</p>
          <button
            class="gcc-method__playback"
            type="button"
            @click="isPlaying ? pauseCycle() : resumeCycle()"
          >
            <i :class="isPlaying ? 'bi bi-pause-fill' : 'bi bi-play-fill'" aria-hidden="true"></i>
            {{ isPlaying ? 'Pausar ciclo' : 'Reanudar ciclo' }}
          </button>
        </div>
        <div
          class="gcc-method__map"
          role="group"
          aria-label="Las seis etapas del ciclo metodológico"
        >
          <svg
            viewBox="0 0 1120 670"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <marker
                id="gcc-method-arrow"
                viewBox="0 0 12 12"
                refX="10"
                refY="6"
                markerWidth="8"
                markerHeight="8"
                orient="auto-start-reverse"
              >
                <path d="M2 2 L10 6 L2 10" />
              </marker>
            </defs>
            <g class="gcc-method__paths" marker-end="url(#gcc-method-arrow)">
              <path d="M300 208 C244 230 202 270 195 300" />
              <path d="M201 400 C226 451 269 481 300 491" />
              <path d="M400 491 C529 448 547 266 650 219" />
              <path d="M750 212 C798 232 841 273 850 300" />
              <path d="M850 400 C830 445 791 480 750 491" />
              <path class="gcc-method__return" d="M650 490 C515 450 535 266 400 211" />
              <path d="M758 495 H946" />
            </g>
            <text x="522" y="205" text-anchor="middle">Volver a aprender</text>
          </svg>
          <div
            v-for="step in steps"
            :key="step.id"
            class="gcc-method__stage"
            :class="'gcc-method__stage--' + step.id"
          >
            <button
              class="gcc-method__node"
              :class="{ 'is-active': active === step.id }"
              :style="{ left: (step.x / 1120) * 100 + '%', top: (step.y / 670) * 100 + '%' }"
              type="button"
              :aria-label="step.id + '. ' + step.title"
              :aria-pressed="active === step.id"
              aria-controls="gcc-method-detail"
              @click="selectStep(step.id)"
            >
              {{ step.id }}
            </button>
            <h2 class="gcc-method__label">{{ step.title }}</h2>
          </div>
          <div class="gcc-method__result">
            <i class="bi bi-chat-square-heart" aria-hidden="true"></i>
            <strong>Siguientes estudios</strong>
          </div>
        </div>
        <p class="gcc-method__learning">{{ text(39) }}</p>
      </div>

      <section
        id="gcc-method-detail"
        class="gcc-method__detail"
        aria-label="Detalle de la etapa seleccionada"
        :aria-live="isPlaying ? 'off' : 'polite'"
        aria-atomic="true"
      >
        <div :key="selected.id" class="gcc-method__detail-content">
          <p class="gcc-calle__eyebrow">Etapa {{ selected.id }} de 6</p>
          <h2>{{ selected.title }}</h2>
          <p class="gcc-method__summary">{{ selected.summary }}</p>
          <dl>
            <div>
              <dt>{{ text(42) }}</dt>
              <dd>{{ selected.input }}</dd>
            </div>
            <div>
              <dt>{{ text(43) }}</dt>
              <dd>{{ selected.action }}</dd>
            </div>
            <div>
              <dt>{{ text(44) }}</dt>
              <dd>{{ selected.output }}</dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
    <footer class="gcc-calle__footer">
      <span>La línea punteada devuelve lo aprendido al enfoque de una nueva intervención.</span>
      <RouterLink :to="{ path: route.path, query: { ...route.query, seccion: 'datos-calle' } }"
        >Ver la estrategia en acción →</RouterLink
      >
    </footer>
  </section>
</template>

<style scoped>
.gcc-method {
  justify-content: flex-start;
  gap: clamp(0.65rem, 1.5svh, 1rem);
}
.gcc-method h1 {
  font-size: clamp(1.75rem, 2.8cqw, 2.75rem);
}
.gcc-method__intro {
  margin: 0;
  color: #5a5855;
  font-size: clamp(0.875rem, 1.2cqw, 1rem);
  line-height: 1.5;
}
.gcc-method__workspace {
  display: grid;
  grid-template-columns: minmax(0, 1.8fr) minmax(0, 1fr);
  gap: 1.5rem;
  align-items: start;
}
.gcc-method__hint {
  margin: 0;
  font-size: 0.75rem;
  color: #64615e;
}
.gcc-method__controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.gcc-method__playback {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  min-height: 2rem;
  padding: 0.35rem 0.6rem;
  border: 1px solid var(--gcc-green-border);
  border-radius: 0.4rem;
  background: var(--gcc-green-surface);
  color: var(--gcc-green-dark);
  font: inherit;
  font-size: 0.75rem;
  font-weight: 800;
  cursor: pointer;
}
.gcc-method__playback:hover {
  background: var(--gcc-green-soft);
}
.gcc-method__playback:focus-visible,
.gcc-method__node:focus-visible {
  outline: 2px solid var(--gcc-green-dark);
  outline-offset: 4px;
}
.gcc-method__detail-content {
  animation: gcc-method-detail-enter 300ms ease-out;
}
@keyframes gcc-method-detail-enter {
  from {
    opacity: 0;
    transform: translateX(6px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
.gcc-method__map {
  position: relative;
  aspect-ratio: 1120 / 600;
}
.gcc-method__map svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.gcc-method__paths {
  fill: none;
  stroke: var(--gcc-green-muted);
  stroke-width: 2;
}
.gcc-method__map marker path {
  fill: none;
  stroke: var(--gcc-green-muted);
  stroke-width: 1.5;
}
.gcc-method__return {
  stroke-dasharray: 5 7;
}
.gcc-method__map text {
  fill: var(--gcc-green-dark);
  font-size: 16px;
  font-weight: 700;
}
.gcc-method__node {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 8.5%;
  aspect-ratio: 1;
  border: 1px solid var(--gcc-green-border);
  border-radius: 50%;
  background: var(--gcc-green-soft);
  color: var(--gcc-green-dark);
  font: inherit;
  font-size: clamp(1.25rem, 2.4cqw, 2rem);
  font-weight: 1000;
  cursor: pointer;
  transition:
    background-color 250ms ease,
    color 250ms ease,
    outline-color 250ms ease;
}
.gcc-method__node.is-active {
  background: var(--gcc-green-dark);
  color: white;
  outline: 2px solid var(--gcc-green);
  outline-offset: 4px;
}
.gcc-method__label {
  position: absolute;
  width: 25%;
  margin: 0;
  text-align: center;
  font-size: clamp(0.8125rem, 1.2cqw, 1rem);
  font-weight: 900;
  line-height: 1.25;
}
.gcc-method__stage--1 .gcc-method__label {
  left: 18.75%;
  top: 7%;
}
.gcc-method__stage--2 .gcc-method__label {
  left: 0;
  top: 44%;
  width: 11%;
  text-align: right;
}
.gcc-method__stage--3 .gcc-method__label {
  left: 18.75%;
  top: 85%;
}
.gcc-method__stage--4 .gcc-method__label {
  left: 50%;
  top: 7%;
}
.gcc-method__stage--5 .gcc-method__label {
  left: 82%;
  top: 43%;
  width: 18%;
  text-align: left;
}
.gcc-method__stage--6 .gcc-method__label {
  left: 50%;
  top: 85%;
}
.gcc-method__result {
  position: absolute;
  left: 83%;
  top: 69%;
  width: 17%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
  text-align: center;
}
.gcc-method__result i {
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: #f4eacb;
  color: #434342;
  font-size: 1.4rem;
}
.gcc-method__result strong {
  font-size: 0.8125rem;
  line-height: 1.2;
}
.gcc-method__learning {
  margin: 0;
  color: var(--gcc-green-dark);
  font-size: 0.8125rem;
  font-weight: 800;
  text-align: center;
}
.gcc-method__detail {
  border-left: 2px solid var(--gcc-green);
  padding: 1rem 0 1rem 1.25rem;
}
.gcc-method__detail h2 {
  margin: 0;
  font-size: clamp(1.25rem, 1.8cqw, 1.75rem);
  font-weight: 1000;
  line-height: 1.2;
}
.gcc-method__summary {
  margin: 0.75rem 0;
  font-size: 0.875rem;
  line-height: 1.5;
}
.gcc-method__detail dl {
  margin: 0;
  display: grid;
  gap: 0.75rem;
}
.gcc-method__detail dt {
  margin-bottom: 0.2rem;
  color: var(--gcc-green-dark);
  font-size: 0.6875rem;
  font-weight: 900;
}
.gcc-method__detail dd {
  margin: 0;
  font-size: 0.8125rem;
  color: #5a5855;
  line-height: 1.5;
}
@container (max-width: 850px) {
  .gcc-method__workspace {
    grid-template-columns: minmax(0, 1fr);
  }
  .gcc-method__map {
    aspect-ratio: auto;
    padding: 1rem 0;
    display: grid;
    gap: 0.75rem;
  }
  .gcc-method__map svg {
    display: none;
  }
  .gcc-method__stage {
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  .gcc-method__node {
    position: static;
    transform: none;
    flex-shrink: 0;
    width: 2.75rem;
  }
  .gcc-method__stage .gcc-method__label {
    position: static;
    width: auto;
    text-align: left;
    font-size: 1rem;
  }
  .gcc-method__result {
    position: static;
    width: auto;
    flex-direction: row;
    text-align: left;
  }
  .gcc-method__detail {
    padding-left: 1rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .gcc-method__detail-content {
    animation: none;
  }
  .gcc-method__node {
    transition: none;
  }
}
</style>
