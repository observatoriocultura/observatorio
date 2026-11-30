<script setup>
import { ref } from 'vue'

const activeStep = ref(1)
// Contenido del esquema conceptual aportado para esta demo.
// Las cifras se conservan atribuidas al esquema, sin sustituir balances de otras fuentes.
const steps = [
  {
    id: 1,
    title: 'Publicar',
    environment: 'Digital',
    color: '#623ce6',
    ink: '#ffffff',
    path: 'M20 170 A150 150 0 0 1 170 20 L170 78 A92 92 0 0 0 78 170 Z',
    x: 88,
    y: 91,
    input:
      'Resultados de encuestas e investigaciones, como los de lectura, escritura y oralidad de 2025.',
    action:
      'Publicarlos en el repositorio abierto del Observatorio, disponible para todas las personas.',
    output: 'Datos abiertos que cualquier persona pueda explorar.',
    caseTitle: 'Un hallazgo de la encuesta',
    caseText:
      'Una de cada cinco personas encuentra difícil comenzar a escribir o compartir lo que escribe.',
  },
  {
    id: 2,
    title: 'Narrar',
    environment: 'Diseño narrativo',
    color: '#f4da47',
    ink: '#252036',
    path: 'M170 20 A150 150 0 0 1 320 170 L262 170 A92 92 0 0 0 170 78 Z',
    x: 252,
    y: 91,
    input: 'Los hallazgos y el conocimiento del equipo investigador.',
    action:
      'Traducir los hallazgos técnicos en preguntas cotidianas durante sesiones creativas. La narrativa se construye sobre tres ejes: gusto, sentido y práctica.',
    output: 'Dispositivos: tarjetas de sí/no, cápsulas de datos sorpresa y micrófono abierto.',
    caseTitle: 'Una pregunta cotidiana',
    caseText: '¿Qué le escribirías a la persona que te enseñó a escribir?',
  },
  {
    id: 3,
    title: 'Salir al encuentro',
    environment: 'Presencial · Analógico',
    color: '#edc4d9',
    ink: '#252036',
    path: 'M320 170 A150 150 0 0 1 170 320 L170 262 A92 92 0 0 0 262 170 Z',
    x: 252,
    y: 258,
    input: 'Los dispositivos, con facilitadores de IDIPRON y personal de la SCRD.',
    action:
      'Llevarlos a librerías, ferias y espacios deliberativos, como las asambleas de Barrios Vivos, con un código QR que conecta al repositorio.',
    output: 'Conversaciones: el esquema reporta más de 5.200 desde 2024.',
    caseTitle: 'Feria del libro y librerías',
    caseText:
      'El esquema registra 1.438 mensajes en la feria del libro y una experiencia de micrófono abierto en Matorral.',
  },
  {
    id: 4,
    title: 'Devolver',
    environment: 'Digital',
    color: '#c8b7ff',
    ink: '#252036',
    path: 'M170 320 A150 150 0 0 1 20 170 L78 170 A92 92 0 0 0 170 262 Z',
    x: 88,
    y: 258,
    input: 'Lo que las personas escribieron y contaron en la calle.',
    action:
      'Sistematizar los hallazgos, sin publicar historias individuales, y devolverlos al repositorio junto a los datos originales.',
    output: 'Cifras y voces, lado a lado, disponibles para consulta pública.',
    caseTitle: 'De vuelta al repositorio',
    caseText: 'Hallazgos sistematizados junto a los resultados originales de la investigación.',
  },
]

function selectStep(id) {
  activeStep.value = id
}

function navigateRing(event, index) {
  const offsets = {
    ArrowRight: 1,
    ArrowDown: 1,
    ArrowLeft: -1,
    ArrowUp: -1,
    Home: -index,
    End: 3 - index,
  }
  if (!(event.key in offsets)) return
  event.preventDefault()
  const next = (index + offsets[event.key] + steps.length) % steps.length
  activeStep.value = steps[next].id
  event.currentTarget.parentElement.querySelectorAll('[role="button"]')[next].focus()
}
</script>

<template>
  <section id="dalc-ciclo" class="data-cycle" aria-labelledby="dalc-cycle-title" tabindex="-1">
    <div class="cycle-shell">
      <header class="cycle-heading">
        <div>
          <p class="cycle-eyebrow">
            <span aria-hidden="true">↻</span> La metodología, de un vistazo
          </p>
          <h2 id="dalc-cycle-title">
            Datos abiertos.<br /><span>Una conversación que vuelve.</span>
          </h2>
        </div>
        <p>
          De la investigación a la conversación ciudadana, y de la conversación a nuevo conocimiento
          abierto. Así se conectan los datos y la calle.
        </p>
      </header>

      <div class="cycle-map">
        <div class="map-boundaries">
          <div class="map-note boundary-note">
            <span>Entrada</span>
            <p>Resultados de encuestas e investigaciones.</p>
            <i class="bi bi-arrow-right" aria-hidden="true"></i>
          </div>
          <div class="map-note boundary-note">
            <span>Salida pública</span>
            <p>Cifras y voces, disponibles para todas las personas.</p>
            <i class="bi bi-arrow-left" aria-hidden="true"></i>
          </div>
        </div>

        <div class="ring-container">
          <svg
            viewBox="0 0 340 340"
            role="group"
            aria-labelledby="dalc-ring-title dalc-ring-description"
            class="cycle-ring"
          >
            <title id="dalc-ring-title">El ciclo de datos abiertos</title>
            <desc id="dalc-ring-description">
              Publicar, narrar, salir al encuentro y devolver. El ciclo continúa con lo que dijo la
              ciudadanía. Selecciona una etapa para resaltar su ficha. Puedes usar las flechas para
              recorrer las etapas.
            </desc>
            <g class="ring-stages">
              <g
                v-for="(step, index) in steps"
                :key="step.id"
                role="button"
                tabindex="0"
                :aria-label="`${step.id}. ${step.title}`"
                :aria-pressed="activeStep === step.id"
                :aria-controls="`dalc-cycle-step-${step.id}`"
                class="ring-stage"
                :class="{ selected: activeStep === step.id }"
                @click="selectStep(step.id)"
                @keydown.enter.prevent="selectStep(step.id)"
                @keydown.space.prevent="selectStep(step.id)"
                @keydown="navigateRing($event, index)"
              >
                <path :d="step.path" :fill="step.color" />
                <text
                  :x="step.x"
                  :y="step.y"
                  :fill="step.ink"
                  text-anchor="middle"
                  dominant-baseline="central"
                  aria-hidden="true"
                >
                  {{ step.id }}
                </text>
              </g>
            </g>
            <g class="ring-arrows" fill="#292044" aria-hidden="true">
              <path d="M165 40 L178 48 L165 56 Z" />
              <path d="M284 165 L300 165 L292 178 Z" />
              <path d="M175 284 L162 292 L175 300 Z" />
              <path fill="#ffffff" d="M40 175 L48 162 L56 175 Z" />
            </g>
            <text x="170" y="159" text-anchor="middle" class="ring-center" aria-hidden="true">
              <tspan x="170">Ciclo de</tspan>
              <tspan x="170" dy="25">datos abiertos</tspan>
            </text>
            <text x="170" y="208" text-anchor="middle" class="ring-center-note" aria-hidden="true">
              INVESTIGAR ↔ CONVERSAR
            </text>
          </svg>
          <p class="ring-hint">
            <i class="bi bi-hand-index" aria-hidden="true"></i> Selecciona una etapa del ciclo
          </p>
        </div>

        <div class="map-context">
          <div class="map-note context-note">
            <span>Cada vuelta escucha</span>
            <p>El siguiente recorrido parte de lo que la ciudadanía expresó en el anterior.</p>
          </div>
          <div class="map-note context-note">
            <span>Dos mundos conectados</span>
            <p>El repositorio digital y los encuentros presenciales en la calle.</p>
          </div>
        </div>
      </div>

      <div class="cycle-reading-key">
        <span><i class="bi bi-arrow-down" aria-hidden="true"></i> Sigue las cuatro etapas</span
        ><span class="case-key">Caso aplicado: lectura, escritura y oralidad</span>
      </div>
      <div class="cycle-steps">
        <article
          v-for="step in steps"
          :id="`dalc-cycle-step-${step.id}`"
          :key="step.id"
          class="cycle-step"
          :class="{ 'is-active': activeStep === step.id }"
          :aria-labelledby="`dalc-cycle-step-title-${step.id}`"
        >
          <div class="step-body">
            <p class="environment" :class="{ analogue: step.id === 3 }">{{ step.environment }}</p>
            <h3 :id="`dalc-cycle-step-title-${step.id}`">
              <button
                type="button"
                :aria-pressed="activeStep === step.id"
                @click="selectStep(step.id)"
              >
                <span class="step-number" :style="{ background: step.color, color: step.ink }">{{
                  step.id
                }}</span
                >{{ step.title
                }}<i
                  v-if="activeStep === step.id"
                  class="bi bi-arrow-down-right"
                  aria-hidden="true"
                ></i>
              </button>
            </h3>
            <dl>
              <div>
                <dt>Entrada</dt>
                <dd>{{ step.input }}</dd>
              </div>
              <div>
                <dt>Qué hacemos</dt>
                <dd>{{ step.action }}</dd>
              </div>
              <div>
                <dt>Resultado</dt>
                <dd>{{ step.output }}</dd>
              </div>
            </dl>
          </div>
          <div class="step-case">
            <p class="case-label">El caso, paso {{ step.id }}</p>
            <h4>{{ step.caseTitle }}</h4>
            <p>{{ step.caseText }}</p>
          </div>
        </article>
      </div>
      <footer class="cycle-source">
        <i class="bi bi-info-circle" aria-hidden="true"></i>
        <p>
          Fuente: esquema conceptual de la metodología compartido para esta demo. Las cifras de una
          de cada cinco personas, 1.438 mensajes y más de 5.200 conversaciones desde 2024
          corresponden a ese material; sus referencias y fechas de corte están pendientes de
          validación.
        </p>
      </footer>
    </div>
  </section>
</template>

<style scoped>
.data-cycle {
  --cycle-accent: var(--dalc-purple, #623ce6);
  --cycle-muted: var(--dalc-muted, #646071);
  --cycle-paper: #faf9f5;
  background: var(--dalc-paper, #faf9f5);
  color: var(--dalc-ink, #252036);
  padding: 80px 0;
  container-type: inline-size;
  container-name: method-cycle;
}
.cycle-shell {
  width: min(100% - 96px, 1200px);
  margin-inline: auto;
}
.cycle-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 48px;
  margin-bottom: 32px;
}
.cycle-eyebrow {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.65rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-weight: 650;
  color: var(--cycle-accent);
  margin: 0 0 20px;
}
.cycle-eyebrow > span {
  font-size: 1.3rem;
  line-height: 1;
}
.cycle-heading h2 {
  font-weight: 650;
  font-size: clamp(1.9rem, 3.5vw, 2.8rem);
  line-height: 1.12;
  letter-spacing: -0.055em;
  margin: 0;
}
.cycle-heading h2 span {
  color: var(--cycle-accent);
}
.cycle-heading > p {
  max-width: 340px;
  color: var(--cycle-muted);
  font-size: 0.83rem;
  margin: 0 0 3px;
}
.cycle-map {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(270px, 360px) minmax(0, 1fr);
  gap: 34px;
  align-items: center;
  padding: 20px 0 30px;
}
.map-boundaries,
.map-context {
  display: flex;
  flex-direction: column;
  gap: 72px;
}
.map-note {
  position: relative;
  border-radius: 10px;
  padding: 17px 18px;
}
.map-note > span {
  display: block;
  font-size: 0.62rem;
  font-weight: 750;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: var(--cycle-accent);
  margin-bottom: 7px;
}
.map-note > p {
  font-size: 0.8rem;
  line-height: 1.6;
  margin: 0;
}
.boundary-note {
  background: white;
  border: 1px solid #c3b3e1;
}
.boundary-note > i {
  position: absolute;
  left: 100%;
  width: 34px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--cycle-accent);
  text-align: center;
  font-size: 1.3rem;
}
.context-note {
  background: #eee8fa;
  border: 1px solid #d7cde7;
}
.cycle-ring {
  display: block;
  width: 100%;
  overflow: visible;
}
.ring-stage {
  cursor: pointer;
  outline: none;
}
.ring-stage path {
  stroke: #faf9f5;
  stroke-width: 3;
  transition:
    filter 180ms,
    stroke 180ms;
}
.ring-stage:hover path {
  filter: brightness(0.94);
}
.ring-stage.selected path {
  stroke: #292044;
  stroke-width: 3;
}
.ring-stage:focus-visible path {
  stroke: #623ce6;
  stroke-width: 5;
}
.ring-stage text {
  font-size: 25px;
  font-weight: 700;
  pointer-events: none;
}
.ring-arrows {
  pointer-events: none;
}
.ring-center {
  font-size: 18px;
  font-weight: 650;
  fill: #292044;
  pointer-events: none;
}
.ring-center-note {
  font-size: 6.8px;
  letter-spacing: 1px;
  fill: #646071;
  pointer-events: none;
}
.ring-hint {
  text-align: center;
  margin: 8px 0 0;
  font-size: 0.65rem;
  color: var(--cycle-muted);
}
.ring-hint i {
  margin-right: 5px;
}
.cycle-reading-key {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  border-top: 1px solid #ded9e6;
  padding-top: 22px;
  margin-bottom: 18px;
  font-size: 0.68rem;
  color: var(--cycle-accent);
  font-weight: 600;
}
.cycle-reading-key i {
  margin-right: 8px;
}
.case-key {
  color: var(--cycle-muted);
  font-weight: 450;
}
.cycle-steps {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}
.cycle-step {
  display: flex;
  flex-direction: column;
  border: 1px solid #ded9e6;
  border-radius: 12px;
  background: white;
  overflow: hidden;
  transition:
    border-color 180ms,
    box-shadow 180ms;
}
.cycle-step.is-active {
  border-color: var(--cycle-accent);
  box-shadow: 0 0 0 2px #623ce617;
}
.step-body {
  padding: 22px 19px;
  flex: 1;
}
.environment {
  display: inline-flex;
  align-items: center;
  min-height: 22px;
  border: 1px solid #d5cce5;
  border-radius: 20px;
  padding: 2px 8px;
  font-size: 0.54rem;
  letter-spacing: 0.06em;
  font-weight: 650;
  color: var(--cycle-accent);
  text-transform: uppercase;
  margin-bottom: 18px;
}
.environment.analogue {
  background: #f5ecc1;
  border-color: #d8cca0;
  color: #746119;
}
.cycle-step h3 {
  margin: 0 0 25px;
}
.cycle-step h3 > button {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: var(--cycle-accent);
  font:
    650 0.93rem/1.3 'Inter',
    sans-serif;
  text-align: left;
}
.cycle-step h3 i {
  font-size: 0.75rem;
  margin-left: auto;
}
.step-number {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  border-radius: 50%;
  font-size: 0.7rem;
}
.cycle-step dl {
  margin: 0;
}
.cycle-step dl > div + div {
  margin-top: 23px;
}
.cycle-step dt {
  color: var(--cycle-accent);
  font-size: 0.58rem;
  font-weight: 750;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  margin-bottom: 7px;
}
.cycle-step dd {
  font-size: 0.78rem;
  line-height: 1.7;
  margin: 0;
  color: #646071;
}
.step-case {
  background: #f0edf6;
  border-top: 1px solid #ded9e6;
  padding: 18px 19px;
  min-height: 190px;
}
.step-case .case-label {
  font-size: 0.53rem;
  color: var(--cycle-accent);
  text-transform: uppercase;
  letter-spacing: 0.09em;
  font-weight: 650;
  margin: 0 0 10px;
}
.step-case h4 {
  font:
    650 0.78rem/1.5 'Inter',
    sans-serif;
  margin: 0 0 7px;
}
.step-case > p:last-child {
  font-size: 0.74rem;
  line-height: 1.7;
  color: #646071;
  margin: 0;
}
.cycle-source {
  display: flex;
  align-items: start;
  gap: 10px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #ded9e6;
  color: var(--cycle-muted);
}
.cycle-source > i {
  font-size: 0.85rem;
}
.cycle-source p {
  font-size: 0.64rem;
  margin: 0;
  max-width: 950px;
}
button:focus-visible {
  outline: 3px solid #623ce6;
  outline-offset: 5px;
  border-radius: 3px;
}
@container method-cycle (max-width:1050px) {
  .cycle-shell {
    width: calc(100% - 64px);
  }
  .cycle-map {
    gap: 22px;
    grid-template-columns: minmax(0, 1fr) 290px minmax(0, 1fr);
  }
  .boundary-note > i {
    width: 22px;
  }
  .cycle-steps {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
  }
  .step-case {
    min-height: 155px;
  }
}
@container method-cycle (max-width:750px) {
  .cycle-shell {
    width: calc(100% - 40px);
  }
  .cycle-heading {
    flex-direction: column;
    align-items: start;
    gap: 20px;
  }
  .cycle-heading > p {
    max-width: 100%;
  }
  .cycle-map {
    grid-template-columns: 1fr 1fr;
    gap: 24px 14px;
  }
  .ring-container {
    grid-column: 1/-1;
    grid-row: 1;
    width: min(100%, 340px);
    margin-inline: auto;
  }
  .map-boundaries,
  .map-context {
    gap: 14px;
    align-self: stretch;
  }
  .map-note {
    flex: 1;
    padding: 14px;
  }
  .boundary-note > i {
    display: none;
  }
  .map-note p {
    font-size: 0.75rem;
  }
  .cycle-reading-key {
    flex-direction: column;
    gap: 8px;
  }
}
@container method-cycle (max-width:460px) {
  .cycle-steps {
    grid-template-columns: 1fr;
  }
  .step-case {
    min-height: 0;
  }
  .step-body {
    padding: 22px;
  }
  .cycle-step dd {
    font-size: 0.83rem;
  }
  .step-case {
    padding: 20px 22px;
  }
  .step-case > p:last-child {
    font-size: 0.8rem;
  }
  .cycle-source p {
    font-size: 0.67rem;
  }
}
@media (max-width: 600px) {
  .data-cycle {
    padding-block: 54px;
  }
}
@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
  }
}
</style>
