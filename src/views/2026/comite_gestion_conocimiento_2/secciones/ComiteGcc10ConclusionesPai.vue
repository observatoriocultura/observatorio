<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

const dataUrl =
  import.meta.env.BASE_URL + 'content/2026/comite_gestion_conocimiento_2/data/conclusiones_pai.json'
const lines = ['Sector Cultura', 'Cultura Ciudadana']
const payload = ref(null)
const loading = ref(true)
const error = ref('')
const selectedId = ref(null)
const detailHeading = ref(null)
const detailView = ref(null)
const parentButtons = new Map()
let controller
let disposed = false

const conclusions = computed(() => payload.value?.conclusiones ?? [])
const executiveConclusions = computed(() =>
  conclusions.value
    .filter((item) => item.nivel === 1)
    .sort((a, b) => a.conclusion_id - b.conclusion_id),
)
const groups = computed(() =>
  lines.map((name) => ({
    name,
    items: executiveConclusions.value.filter((item) => item.linea_investigacion === name),
  })),
)
const current = computed(() =>
  executiveConclusions.value.find((item) => item.conclusion_id === selectedId.value),
)
const associated = computed(() =>
  conclusions.value
    .filter((item) => item.nivel === 2 && item.conclusion_id_padre === selectedId.value)
    .sort((a, b) => a.conclusion_id - b.conclusion_id),
)
const sourceUrl = computed(() => {
  const url = payload.value?.fuente?.url
  return typeof url === 'string' && url.startsWith('https://docs.google.com/spreadsheets/')
    ? url
    : ''
})
const isCitizen = (line) => line === 'Cultura Ciudadana'
function setParentButton(id, element) {
  if (element) parentButtons.set(id, element)
  else parentButtons.delete(id)
}
async function selectConclusion(id) {
  if (!executiveConclusions.value.some((item) => item.conclusion_id === id)) return
  selectedId.value = id
  await nextTick()
  detailView.value?.scrollIntoView({ block: 'start' })
  detailHeading.value?.focus({ preventScroll: true })
}
async function backToGeneral() {
  const previous = selectedId.value
  selectedId.value = null
  await nextTick()
  const button = parentButtons.get(previous)
  button?.focus({ preventScroll: true })
  button?.scrollIntoView({ block: 'nearest' })
}
function validateData(data) {
  if (data?.anio !== 2026 || !Array.isArray(data.conclusiones)) throw new Error('Formato no válido')
  const ids = new Set()
  const parents = new Map()
  for (const item of data.conclusiones) {
    if (
      !Number.isSafeInteger(item.conclusion_id) ||
      item.conclusion_id < 1 ||
      ids.has(item.conclusion_id) ||
      ![1, 2].includes(item.nivel) ||
      !lines.includes(item.linea_investigacion) ||
      ['tema', 'titulo_conclusion', 'texto_conclusion'].some(
        (field) => typeof item[field] !== 'string' || !item[field].trim(),
      ) ||
      (item.notas !== undefined && typeof item.notas !== 'string')
    )
      throw new Error('Conclusión no válida')
    ids.add(item.conclusion_id)
    if (item.nivel === 1) {
      if (item.conclusion_id_padre !== null) throw new Error('Jerarquía no válida')
      parents.set(item.conclusion_id, item)
    }
  }
  for (const item of data.conclusiones.filter((item) => item.nivel === 2)) {
    const parent = parents.get(item.conclusion_id_padre)
    if (!parent || parent.linea_investigacion !== item.linea_investigacion)
      throw new Error('Asociación no válida')
  }
}
async function load() {
  controller?.abort()
  const request = new AbortController()
  controller = request
  loading.value = true
  error.value = ''
  try {
    const response = await fetch(dataUrl, { signal: request.signal })
    if (!response.ok) throw new Error('No se pudo cargar el archivo')
    const data = await response.json()
    validateData(data)
    if (disposed) return
    selectedId.value = null
    payload.value = data
  } catch (loadError) {
    if (loadError.name !== 'AbortError' && !disposed)
      error.value = 'No se pudieron cargar las conclusiones del PAI.'
  } finally {
    if (controller === request && !disposed) loading.value = false
  }
}
onMounted(load)
onBeforeUnmount(() => {
  disposed = true
  controller?.abort()
})
</script>

<template>
  <section class="gcc-conclusions" aria-labelledby="gcc-conclusions-title">
    <header class="gcc-conclusions__heading">
      <div>
        <p class="gcc-conclusions__eyebrow">PAI 2026 · Síntesis ejecutiva</p>
        <h1 id="gcc-conclusions-title">Conclusiones del PAI</h1>
      </div>
      <p v-if="payload && !loading && !error" class="gcc-conclusions__balance">
        {{
          current
            ? associated.length + ' conclusiones asociadas · Nivel 2'
            : executiveConclusions.length + ' conclusiones generales · 2 líneas'
        }}
      </p>
    </header>

    <p v-if="loading" class="gcc-conclusions__state" role="status">Cargando conclusiones…</p>
    <div v-else-if="error" class="gcc-conclusions__state" role="alert">
      <p>{{ error }}</p>
      <button class="gcc-conclusions__button" type="button" @click="load">Volver a intentar</button>
    </div>
    <p v-else-if="!executiveConclusions.length" class="gcc-conclusions__state">
      No hay conclusiones ejecutivas registradas.
    </p>

    <template v-else>
      <div v-if="!current" class="gcc-conclusions__columns">
        <section
          v-for="(group, index) in groups"
          :key="group.name"
          class="gcc-conclusions__line"
          :class="{ 'is-citizen': isCitizen(group.name) }"
          :aria-labelledby="'gcc-conclusions-line-' + index"
        >
          <header class="gcc-conclusions__line-heading">
            <h2 :id="'gcc-conclusions-line-' + index">{{ group.name }}</h2>
            <span>{{ group.items.length }} conclusiones</span>
          </header>
          <div class="gcc-conclusions__cards">
            <article
              v-for="item in group.items"
              :key="item.conclusion_id"
              class="gcc-conclusions__card gcc-conclusions__card--selectable"
            >
              <h3>
                <button
                  :ref="(element) => setParentButton(item.conclusion_id, element)"
                  class="gcc-conclusions__select"
                  type="button"
                  :aria-describedby="'gcc-conclusion-text-' + item.conclusion_id"
                  @click="selectConclusion(item.conclusion_id)"
                >
                  {{ item.titulo_conclusion }}
                  <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
                </button>
              </h3>
              <p :id="'gcc-conclusion-text-' + item.conclusion_id">{{ item.texto_conclusion }}</p>
            </article>
          </div>
        </section>
      </div>

      <div v-else ref="detailView" class="gcc-conclusions__detail">
        <button class="gcc-conclusions__button" type="button" @click="backToGeneral">
          ← Volver a conclusiones generales
        </button>
        <header
          class="gcc-conclusions__current"
          :class="{ 'is-citizen': isCitizen(current.linea_investigacion) }"
        >
          <p class="gcc-conclusions__line-label">{{ current.linea_investigacion }}</p>
          <h2 ref="detailHeading" tabindex="-1">{{ current.titulo_conclusion }}</h2>
          <p class="gcc-conclusions__detail-hint">
            Conclusiones de nivel 2 que sustentan esta síntesis
          </p>
        </header>
        <div v-if="associated.length" class="gcc-conclusions__detail-grid">
          <article
            v-for="item in associated"
            :key="item.conclusion_id"
            class="gcc-conclusions__card"
          >
            <h3>{{ item.titulo_conclusion }}</h3>
            <p>{{ item.texto_conclusion }}</p>
          </article>
        </div>
        <p v-else>No hay conclusiones de nivel 2 asociadas.</p>
      </div>

      <footer class="gcc-conclusions__footer">
        <span>{{
          current
            ? 'Detalle de la conclusión seleccionada'
            : 'Selecciona una conclusión para explorar sus hallazgos asociados.'
        }}</span>
        <a v-if="sourceUrl" :href="sourceUrl" target="_blank" rel="noopener noreferrer"
          >Ver tabla y fuentes ↗</a
        >
      </footer>
    </template>
  </section>
</template>

<style scoped>
.gcc-conclusions {
  --conclusions-accent: var(--gcc-green-dark);
  --line-color: #703ca5;
  display: flex;
  flex-direction: column;
  gap: clamp(0.75rem, 1.8svh, 1.25rem);
  min-height: var(--gcc-slide-height, 100svh);
  padding: var(--gcc-slide-padding-y) var(--gcc-slide-padding-x);
}
.gcc-conclusions__heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
}
.gcc-conclusions__eyebrow {
  margin: 0 0 0.35rem;
  color: var(--conclusions-accent);
  font-size: 0.75rem;
  font-weight: 900;
}
h1 {
  margin: 0;
  font-size: clamp(1.75rem, 2.6cqw, 2.75rem);
  font-weight: 1000;
  line-height: 1.1;
  letter-spacing: -0.03em;
}
.gcc-conclusions__balance {
  margin: 0 0 0.1rem;
  color: #64615e;
  font-size: 0.75rem;
  font-weight: 700;
}
.gcc-conclusions__columns {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(1rem, 2cqw, 2rem);
  align-items: start;
}
.gcc-conclusions__line,
.gcc-conclusions__detail {
  scroll-margin-top: calc(var(--gcc-navigation-height) + 1rem);
}
.gcc-conclusions__current {
  --line-color: #703ca5;
  min-width: 0;
}
.gcc-conclusions__line.is-citizen,
.gcc-conclusions__current.is-citizen {
  --line-color: #f3b300;
}
.gcc-conclusions__line-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.3rem 1rem;
  padding: 0.55rem 0 0.7rem;
  margin-bottom: 0.65rem;
  border-top: 3px solid var(--line-color);
}
.gcc-conclusions__line-heading h2 {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 1000;
}
.gcc-conclusions__line-heading span {
  color: #64615e;
  font-size: 0.6875rem;
}
.gcc-conclusions__cards {
  display: grid;
  gap: 0.65rem;
}
.gcc-conclusions__card {
  position: relative;
  min-width: 0;
  padding: clamp(0.9rem, 1.3cqw, 1.25rem);
  border: 1px solid rgb(var(--gcc-green-dark-rgb) / 15%);
  border-radius: 0.75rem;
  background: rgb(255 255 255 / 45%);
}
.gcc-conclusions__card h3 {
  margin: 0 0 0.5rem;
  font-size: clamp(1.0625rem, 1.65cqw, 1.5rem);
  font-weight: 1000;
  letter-spacing: -0.02em;
  line-height: 1.2;
  text-wrap: pretty;
}
.gcc-conclusions__card p {
  margin: 0;
  color: #5a5855;
  font-size: clamp(0.875rem, 1.15cqw, 1rem);
  font-weight: 600;
  line-height: 1.5;
}
.gcc-conclusions__select {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-align: left;
  cursor: pointer;
}
.gcc-conclusions__select::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 0.75rem;
}
.gcc-conclusions__select i {
  flex-shrink: 0;
  margin-top: 0.2rem;
  color: var(--conclusions-accent);
  font-size: 0.8rem;
}
.gcc-conclusions__card--selectable:hover,
.gcc-conclusions__card--selectable:focus-within {
  border-color: rgb(var(--gcc-green-dark-rgb) / 45%);
  background: var(--gcc-green-soft);
}
.gcc-conclusions__select:focus-visible {
  outline: none;
}
.gcc-conclusions__select:focus-visible::after {
  outline: 2px solid var(--conclusions-accent);
  outline-offset: 2px;
}
.gcc-conclusions__button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  min-height: 2.75rem;
  padding: 0.45rem 0.75rem;
  border: 1px solid rgb(var(--gcc-green-dark-rgb) / 25%);
  border-radius: 0.5rem;
  background: transparent;
  color: var(--conclusions-accent);
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 800;
  cursor: pointer;
}
.gcc-conclusions__button:hover {
  background: rgb(var(--gcc-green-rgb) / 8%);
}
.gcc-conclusions__current {
  padding: 0.75rem 0 0 1rem;
  margin: 0.75rem 0 1rem;
  border-left: 3px solid var(--line-color);
}
.gcc-conclusions__line-label {
  margin: 0 0 0.35rem;
  color: var(--gcc-ink);
  font-size: 0.75rem;
  font-weight: 900;
}
.gcc-conclusions__current h2 {
  max-width: 62rem;
  margin: 0;
  font-size: clamp(1.375rem, 2cqw, 2rem);
  font-weight: 1000;
  line-height: 1.2;
  letter-spacing: -0.02em;
  scroll-margin-top: calc(var(--gcc-navigation-height) + 1rem);
}
.gcc-conclusions__detail-hint {
  margin: 0.5rem 0 0;
  color: #64615e;
  font-size: 0.75rem;
}
.gcc-conclusions__detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: stretch;
  gap: 0.75rem;
}
.gcc-conclusions__footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4rem 1rem;
  color: #64615e;
  font-size: 0.6875rem;
}
.gcc-conclusions__footer a {
  color: var(--conclusions-accent);
  font-weight: 800;
  text-underline-offset: 3px;
}
.gcc-conclusions__button:focus-visible,
.gcc-conclusions__footer a:focus-visible,
.gcc-conclusions__current h2:focus-visible {
  outline: 2px solid var(--conclusions-accent);
  outline-offset: 3px;
}
@media (min-width: 1000px) and (max-height: 800px) {
  .gcc-conclusions {
    gap: 0.65rem;
  }
  .gcc-conclusions__line-heading {
    padding-bottom: 0.4rem;
    margin-bottom: 0.4rem;
  }
  .gcc-conclusions__card {
    padding: 0.75rem;
  }
  .gcc-conclusions__card h3 {
    font-size: 1.25rem;
  }
  .gcc-conclusions__card p {
    font-size: 0.875rem;
    line-height: 1.45;
  }
}
@container (max-width: 700px) {
  .gcc-conclusions__columns,
  .gcc-conclusions__detail-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .gcc-conclusions__card h3 {
    font-size: 1.25rem;
  }
  .gcc-conclusions__card p {
    font-size: 0.9375rem;
  }
}
</style>
