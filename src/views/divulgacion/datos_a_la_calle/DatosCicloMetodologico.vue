<script setup>
import { useDatosIdioma } from './i18n.js'
const { t } = useDatosIdioma()
import { computed, ref } from 'vue'

const activeStep = ref(1)
const map = ref(null)
// Contenido adaptado del esquema «Intervención y ciclo de aprendizaje» aportado por el equipo.
const steps = computed(() => [
  {
    id: 1,
    title: t('cycle.text001'),
    color: '#f4da47',
    ink: '#292044',
    x: 350,
    y: 205,
    summary: t('cycle.text002'),
    input: t('cycle.text003'),
    action: t('cycle.text004'),
    output: t('cycle.text005'),
  },
  {
    id: 2,
    title: t('cycle.text006'),
    color: '#edbdd7',
    ink: '#292044',
    x: 195,
    y: 350,
    summary: t('cycle.text007'),
    input: t('cycle.text008'),
    action: t('cycle.text009'),
    output: t('cycle.text010'),
  },
  {
    id: 3,
    title: t('cycle.text011'),
    color: '#ab4080',
    ink: '#ffffff',
    x: 350,
    y: 495,
    summary: t('cycle.text012'),
    input: t('cycle.text013'),
    action: t('cycle.text014'),
    output: t('cycle.text015'),
  },
  {
    id: 4,
    title: t('cycle.text016'),
    color: '#623ce6',
    ink: '#ffffff',
    x: 700,
    y: 205,
    summary: t('cycle.text017'),
    input: t('cycle.text018'),
    action: t('cycle.text019'),
    output: t('cycle.text020'),
  },
  {
    id: 5,
    title: t('cycle.text021'),
    color: '#c8b7ff',
    ink: '#292044',
    x: 850,
    y: 350,
    summary: t('cycle.text022'),
    input: t('cycle.text023'),
    action: t('cycle.text024'),
    output: t('cycle.text025'),
  },
  {
    id: 6,
    title: t('cycle.text026'),
    color: '#292044',
    ink: '#ffffff',
    x: 700,
    y: 495,
    summary: t('cycle.text027'),
    input: t('cycle.text028'),
    action: t('cycle.text029'),
    output: t('cycle.text030'),
  },
])
const selected = computed(() => steps.value[activeStep.value - 1])
const position = (step) => ({
  '--x': `${(step.x / 1120) * 100}%`,
  '--y': `${(step.y / 670) * 100}%`,
  '--step-color': step.color,
  '--step-ink': step.ink,
})
function navigate(event, index) {
  const offsets = {
    ArrowRight: 1,
    ArrowDown: 1,
    ArrowLeft: -1,
    ArrowUp: -1,
    Home: -index,
    End: steps.value.length - 1 - index,
  }
  if (!(event.key in offsets)) return
  event.preventDefault()
  const next = (index + offsets[event.key] + steps.value.length) % steps.value.length
  activeStep.value = steps.value[next].id
  map.value.querySelectorAll('[role="tab"]')[next].focus()
}
</script>

<template>
  <section id="dalc-ciclo" class="data-cycle" aria-labelledby="dalc-cycle-title" tabindex="-1">
    <div class="cycle-shell">
      <header class="cycle-heading">
        <div>
          <p class="cycle-eyebrow"><span aria-hidden="true">∞</span> {{ t('cycle.text031') }}</p>
          <h1 id="dalc-cycle-title">
            {{ t('cycle.text032') }} <br /><span> {{ t('cycle.text033') }} </span>
          </h1>
        </div>
        <p>{{ t('cycle.text034') }}</p>
      </header>

      <p id="dalc-cycle-help" class="cycle-hint">
        <i class="bi bi-hand-index" aria-hidden="true"></i> {{ t('cycle.text035') }}
      </p>
      <div ref="map" class="cycle-map">
        <svg class="cycle-connections" viewBox="0 0 1120 670" aria-hidden="true" focusable="false">
          <defs>
            <marker
              id="dalc-cycle-arrow"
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
          <g class="cycle-paths" marker-end="url(#dalc-cycle-arrow)">
            <path d="M300 208 C244 230 202 270 195 300" />
            <path d="M201 400 C226 451 269 481 300 491" />
            <path d="M400 491 C529 448 547 266 650 219" />
            <path d="M750 212 C798 232 841 273 850 300" />
            <path d="M850 400 C830 445 791 480 750 491" />
            <path class="learning-return" d="M650 490 C515 450 535 266 400 211" />
            <path d="M758 495 H946" />
          </g>
          <text x="522" y="225" class="return-label" text-anchor="middle">
            {{ t('cycle.text036') }}
          </text>
        </svg>

        <div
          class="cycle-stages"
          role="tablist"
          :aria-label="t('cycle.text037')"
          aria-describedby="dalc-cycle-help"
        >
          <div
            v-for="(step, index) in steps"
            :key="step.id"
            class="cycle-stage"
            :class="[`stage-${step.id}`, { 'is-active': activeStep === step.id }]"
            :style="position(step)"
          >
            <button
              :id="`dalc-cycle-tab-${step.id}`"
              class="stage-node"
              type="button"
              role="tab"
              :aria-selected="activeStep === step.id"
              :tabindex="activeStep === step.id ? 0 : -1"
              :aria-label="`${step.id}. ${step.title}`"
              aria-controls="dalc-cycle-detail"
              @click="activeStep = step.id"
              @keydown="navigate($event, index)"
            >
              <span aria-hidden="true">{{ step.id }}</span>
            </button>
            <div class="stage-copy" aria-hidden="true">
              <h3>{{ step.title }}</h3>
              <p>{{ step.summary }}</p>
            </div>
          </div>
        </div>
        <div class="cycle-result">
          <span class="result-icon" aria-hidden="true"
            ><i class="bi bi-chat-square-heart"></i
          ></span>
          <div>
            <h3>{{ t('cycle.text038') }}</h3>
            <p>{{ t('cycle.text039') }}</p>
          </div>
        </div>
      </div>

      <section
        id="dalc-cycle-detail"
        class="cycle-detail"
        role="tabpanel"
        :aria-labelledby="`dalc-cycle-tab-${selected.id}`"
        tabindex="0"
        :style="{ '--selected-color': selected.color, '--selected-ink': selected.ink }"
      >
        <div class="detail-heading">
          <span class="detail-number" aria-hidden="true">{{ selected.id }}</span>
          <div>
            <p class="cycle-eyebrow">
              {{ t('common.stage', { current: selected.id, total: steps.length }) }}
            </p>
            <h3>{{ selected.title }}</h3>
          </div>
        </div>
        <dl :key="selected.id" aria-live="polite" aria-atomic="true">
          <div>
            <dt>{{ t('cycle.text042') }}</dt>
            <dd>{{ selected.input }}</dd>
          </div>
          <div>
            <dt>{{ t('cycle.text043') }}</dt>
            <dd>{{ selected.action }}</dd>
          </div>
          <div>
            <dt>{{ t('cycle.text044') }}</dt>
            <dd>{{ selected.output }}</dd>
          </div>
        </dl>
      </section>
      <footer class="cycle-source">
        <i class="bi bi-arrow-repeat" aria-hidden="true"></i>
        <p>{{ t('cycle.text045') }}</p>
      </footer>
    </div>
  </section>
</template>

<style scoped>
.data-cycle {
  color: var(--dalc-ink, #252036);
  background: var(--dalc-paper, #faf9f5);
  padding: clamp(3rem, 6vw, 5rem) 0;
  container-type: inline-size;
  container-name: method-cycle;
  scroll-margin-top: 6rem;
}
.cycle-shell {
  width: min(calc(100% - 96px), 1200px);
  margin-inline: auto;
}
.cycle-heading {
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: 3rem;
  margin-bottom: 1.8rem;
}
.cycle-eyebrow {
  margin: 0 0 1rem;
  color: #623ce6;
  font-size: 0.68rem;
  font-weight: 750;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}
.cycle-eyebrow > span {
  display: inline-block;
  font-size: 1.5rem;
  vertical-align: middle;
  margin-right: 0.4rem;
}
.cycle-heading h1 {
  margin: 0;
  font-size: clamp(2rem, 3.5vw, 3rem);
  line-height: 1.12;
  letter-spacing: -0.045em;
  font-weight: 750;
}
.cycle-heading h1 span {
  color: #623ce6;
}
.cycle-heading > p {
  max-width: 360px;
  margin: 0;
  color: #646071;
  font-size: 0.9rem;
  line-height: 1.75;
}
.cycle-hint {
  font-size: 0.74rem;
  color: #646071;
  margin: 0;
  padding: 1rem 0;
  border-top: 1px solid #e1dce8;
}
.cycle-hint i {
  margin-right: 0.4rem;
  color: #623ce6;
}
.cycle-map {
  position: relative;
  aspect-ratio: 1120 / 670;
}
.cycle-connections {
  position: absolute;
  width: 100%;
  height: 100%;
  inset: 0;
  overflow: visible;
}
.cycle-paths {
  fill: none;
  stroke: #5a506c;
  stroke-width: 2;
}
.cycle-connections marker path {
  stroke: #5a506c;
  stroke-width: 1.5;
  fill: none;
}
.learning-return {
  stroke-dasharray: 5 7;
}
.return-label {
  font-size: 11px;
  fill: #70657f;
  letter-spacing: 0.4px;
}
.stage-node {
  position: absolute;
  left: var(--x);
  top: var(--y);
  transform: translate(-50%, -50%);
  width: 7.6%;
  aspect-ratio: 1;
  border: 0;
  border-radius: 50%;
  background: var(--step-color);
  color: var(--step-ink);
  font-size: clamp(1.5rem, 3vw, 2rem);
  font-weight: 650;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition:
    box-shadow 150ms,
    scale 150ms;
}
.stage-node:hover {
  box-shadow: 0 0 0 5px #623ce614;
}
.is-active .stage-node {
  outline: 2px solid #623ce6;
  outline-offset: 7px;
}
.stage-node:focus-visible {
  outline: 3px solid #292044;
  outline-offset: 7px;
}
.stage-copy {
  position: absolute;
  text-align: center;
  width: 23%;
}
.stage-copy h3,
.cycle-result h3 {
  font-size: clamp(0.9rem, 1.5vw, 1.13rem);
  font-weight: 750;
  line-height: 1.35;
  margin: 0 0 0.65rem;
  letter-spacing: -0.02em;
}
.stage-copy p,
.cycle-result p {
  font-size: clamp(0.75rem, 1.1vw, 0.85rem);
  color: #646071;
  line-height: 1.65;
  margin: 0;
}
.stage-1 .stage-copy {
  left: 19.75%;
  top: 1%;
}
.stage-2 .stage-copy {
  left: 0;
  top: 43%;
  width: 12%;
  text-align: right;
}
.stage-3 .stage-copy {
  left: 19.75%;
  top: 83%;
}
.stage-4 .stage-copy {
  left: 51%;
  top: 1%;
}
.stage-5 .stage-copy {
  left: 82%;
  top: 43%;
  width: 18%;
  text-align: left;
}
.stage-6 .stage-copy {
  left: 51%;
  top: 83%;
}
.cycle-result {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.result-icon {
  position: absolute;
  left: 89.3%;
  top: 73.88%;
  transform: translate(-50%, -50%);
  width: 7.6%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #f7edbd;
  display: grid;
  place-items: center;
  color: #292044;
  font-size: 2rem;
}
.cycle-result > div {
  position: absolute;
  top: 83%;
  left: 80%;
  width: 20%;
  text-align: center;
}
.cycle-detail {
  padding: 1.6rem 2rem 1.8rem;
  margin-top: 1rem;
  background: white;
  border: 1px solid #e1dbe9;
  border-radius: 1rem;
  box-shadow: 0 8px 32px #29204405;
}
.cycle-detail:focus-visible {
  outline: 3px solid #623ce6;
  outline-offset: 4px;
}
.detail-heading {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}
.detail-number {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--selected-color);
  color: var(--selected-ink);
  font-size: 1.5rem;
  font-weight: 700;
}
.detail-heading .cycle-eyebrow {
  margin: 0 0 0.3rem;
  font-size: 0.62rem;
}
.detail-heading h3 {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 750;
  letter-spacing: -0.025em;
}
.cycle-detail dl {
  display: grid;
  grid-template-columns: 1fr 1.4fr 1fr;
  gap: 2rem;
  margin: 0;
  min-height: 8rem;
}
.cycle-detail dt {
  font-size: 0.65rem;
  font-weight: 750;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #623ce6;
  margin-bottom: 0.65rem;
}
.cycle-detail dd {
  font-size: 0.88rem;
  line-height: 1.75;
  margin: 0;
}
.cycle-source {
  display: flex;
  gap: 0.6rem;
  color: #646071;
  margin-top: 1rem;
  font-size: 0.7rem;
  line-height: 1.7;
}
.cycle-source > i {
  color: #623ce6;
  font-size: 1rem;
}
.cycle-source p {
  margin: 0;
}
@container method-cycle (max-width: 900px) {
  .cycle-shell {
    width: calc(100% - 48px);
  }
  .cycle-heading {
    display: block;
  }
  .cycle-heading > p {
    margin-top: 1.2rem;
    max-width: 42rem;
  }
  .cycle-map {
    aspect-ratio: auto;
    padding: 1rem 0;
  }
  .cycle-connections {
    display: none;
  }
  .cycle-stages {
    position: relative;
    display: grid;
    gap: 0.6rem;
  }
  .cycle-stages::before {
    content: '';
    position: absolute;
    left: 24px;
    top: 24px;
    bottom: 24px;
    border-left: 2px solid #ded4ef;
  }
  .cycle-stage {
    display: flex;
    align-items: center;
    gap: 1.25rem;
    min-height: 64px;
    position: relative;
  }
  .stage-node {
    position: relative;
    left: auto;
    top: auto;
    transform: none;
    flex-shrink: 0;
    width: 48px;
    height: 48px;
    font-size: 1.25rem;
  }
  .is-active .stage-node {
    outline-offset: 3px;
  }
  .stage-copy {
    position: static;
    width: auto !important;
    text-align: left !important;
  }
  .stage-copy h3 {
    margin: 0;
    font-size: 0.95rem;
  }
  .stage-copy p {
    display: none;
  }
  .cycle-result {
    position: static;
    display: flex;
    align-items: center;
    gap: 1.25rem;
    margin-top: 1rem;
  }
  .result-icon {
    position: static;
    transform: none;
    flex-shrink: 0;
    width: 48px;
    height: 48px;
    font-size: 1.4rem;
  }
  .cycle-result > div {
    position: static;
    width: auto;
    text-align: left;
  }
  .cycle-result h3 {
    margin: 0 0 0.25rem;
    font-size: 0.95rem;
  }
  .cycle-result p {
    font-size: 0.78rem;
  }
  .cycle-detail {
    margin-top: 0.7rem;
    padding: 1.5rem;
  }
  .cycle-detail dl {
    grid-template-columns: 1fr;
    gap: 1.2rem;
    min-height: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .stage-node {
    transition: none;
  }
}
</style>
