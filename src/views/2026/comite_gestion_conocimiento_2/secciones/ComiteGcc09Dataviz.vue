<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const dataUrl =
  import.meta.env.BASE_URL + 'content/2026/comite_gestion_conocimiento_2/data/dataviz.json'
const duration = 2000
const payload = ref(null)
const loading = ref(true)
const error = ref('')
const slideIndex = ref(0)
const paused = ref(false)
const hovered = ref(false)
const dialogOpen = ref(false)
const pageVisible = ref(true)
const imageFailed = ref(false)
const dialog = ref(null)
let controller
let timer
let motion

const readyStates = new Set(['Vigente', 'Aprobado'])
const products = computed(() =>
  (payload.value?.visualizaciones ?? [])
    .filter((product) => product.tipo_uso === 'Público')
    .sort(
      (a, b) =>
        Number(readyStates.has(b.estado)) - Number(readyStates.has(a.estado)) ||
        (b.actualizado || '').localeCompare(a.actualizado || '') ||
        Number(b.id) - Number(a.id),
    ),
)
const platformCount = computed(
  () => new Set(products.value.map((product) => product.plataforma)).size,
)
const readyCount = computed(
  () => products.value.filter((product) => readyStates.has(product.estado)).length,
)
const slides = computed(() =>
  products.value.flatMap((product) =>
    product.imagenes.map((image, index) => ({ product, image, imageIndex: index })),
  ),
)
const current = computed(() => slides.value[slideIndex.value])
const imageUrl = computed(() =>
  current.value
    ? import.meta.env.BASE_URL +
      'content/dataviz/thumbnails/' +
      encodeURIComponent(current.value.image.archivo)
    : '',
)
const safeUrl = (value) => (/^https?:\/\//i.test(value || '') ? value : '')

function schedule() {
  clearTimeout(timer)
  if (
    slides.value.length > 1 &&
    !paused.value &&
    !hovered.value &&
    !dialogOpen.value &&
    pageVisible.value
  )
    timer = setTimeout(() => {
      slideIndex.value = (slideIndex.value + 1) % slides.value.length
    }, duration)
}
function move(step) {
  if (!slides.value.length) return
  paused.value = true
  slideIndex.value = (slideIndex.value + step + slides.value.length) % slides.value.length
}
function selectProduct(id) {
  const index = slides.value.findIndex((slide) => slide.product.id === id)
  if (index >= 0) {
    paused.value = true
    slideIndex.value = index
  }
}
function onVisibilityChange() {
  pageVisible.value = !document.hidden
}
function onMotionChange() {
  if (motion.matches) paused.value = true
}
function openImage() {
  dialog.value.showModal()
  dialogOpen.value = true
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

function validateData(data) {
  if (data?.anio !== 2026 || !Array.isArray(data.visualizaciones))
    throw new Error('Catálogo no válido')
  const ids = new Set()
  for (const product of data.visualizaciones) {
    if (
      !product.id ||
      ids.has(product.id) ||
      product.anio_elaboracion !== 2026 ||
      ['titulo', 'descripcion', 'tipo', 'tipo_uso', 'plataforma', 'estado'].some(
        (key) => typeof product[key] !== 'string',
      ) ||
      !product.titulo.trim() ||
      !Array.isArray(product.imagenes) ||
      !product.imagenes.length ||
      product.imagenes.some(
        (image) => !/^\d+\.jpg$/.test(image.archivo) || typeof image.alt !== 'string',
      )
    )
      throw new Error('Producto no válido')
    ids.add(product.id)
  }
}
async function load() {
  controller?.abort()
  const request = new AbortController()
  controller = request
  loading.value = true
  error.value = ''
  clearTimeout(timer)
  try {
    const response = await fetch(dataUrl, { signal: request.signal })
    if (!response.ok) throw new Error('No se pudo cargar el catálogo')
    const data = await response.json()
    validateData(data)
    slideIndex.value = 0
    payload.value = data
  } catch (loadError) {
    if (loadError.name !== 'AbortError')
      error.value = 'No se pudo cargar el catálogo de visualizaciones.'
  } finally {
    if (controller === request) {
      loading.value = false
      schedule()
    }
  }
}
watch([slides, slideIndex, paused, hovered, dialogOpen, pageVisible], schedule)
watch(imageUrl, () => {
  imageFailed.value = false
})
onMounted(() => {
  motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  motion.addEventListener('change', onMotionChange)
  onMotionChange()
  onVisibilityChange()
  document.addEventListener('visibilitychange', onVisibilityChange)
  load()
})
onBeforeUnmount(() => {
  controller?.abort()
  clearTimeout(timer)
  motion?.removeEventListener('change', onMotionChange)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  dialog.value?.close()
})
</script>

<template>
  <section class="gcc-dataviz" aria-labelledby="gcc-dataviz-title">
    <header class="gcc-dataviz__heading">
      <div>
        <p class="gcc-dataviz__eyebrow">¿Qué hicimos? · Contenidos y Dataviz</p>
        <h1 id="gcc-dataviz-title">Visualización de datos</h1>
        <p class="gcc-dataviz__intro">Productos de uso público diseñados durante 2026</p>
      </div>
      <dl
        v-if="payload && !loading && !error"
        class="gcc-dataviz__metrics"
        aria-label="Balance del catálogo de 2026"
      >
        <div>
          <dd>{{ products.length }}</dd>
          <dt>productos</dt>
        </div>
        <div>
          <dd>{{ platformCount }}</dd>
          <dt>plataformas</dt>
        </div>
        <div>
          <dd>{{ readyCount }}</dd>
          <dt>vigentes o aprobados</dt>
        </div>
      </dl>
    </header>

    <p v-if="loading" class="gcc-dataviz__state" role="status">Cargando visualizaciones…</p>
    <div v-else-if="error" class="gcc-dataviz__state" role="alert">
      <p>{{ error }}</p>
      <button class="gcc-dataviz__button" type="button" @click="load">Volver a intentar</button>
    </div>
    <p v-else-if="!current" class="gcc-dataviz__state">
      No hay visualizaciones registradas para 2026.
    </p>
    <div
      v-else
      class="gcc-dataviz__carousel"
      role="region"
      aria-roledescription="carrusel"
      aria-label="Productos de visualización de datos de 2026"
    >
      <div
        class="gcc-dataviz__stage"
        @mouseenter="hovered = true"
        @mouseleave="hovered = false"
        @focusin="paused = true"
      >
        <div class="gcc-dataviz__preview">
          <div class="gcc-dataviz__preview-heading">
            <span
              ><i class="bi bi-window" aria-hidden="true"></i>
              {{ current.product.plataforma }}</span
            ><span>Elaboración 2026</span>
          </div>
          <button
            class="gcc-dataviz__image-button"
            type="button"
            :aria-label="'Ampliar imagen de ' + current.product.titulo"
            @click="openImage"
          >
            <Transition name="gcc-dataviz-image" mode="out-in">
              <img
                v-if="!imageFailed"
                :key="imageUrl"
                :src="imageUrl"
                :alt="current.image.alt"
                decoding="async"
                @error="imageFailed = true"
              />
              <span v-else class="gcc-dataviz__missing"
                ><i class="bi bi-image" aria-hidden="true"></i> Imagen no disponible</span
              >
            </Transition>
            <span class="gcc-dataviz__enlarge"
              ><i class="bi bi-arrows-fullscreen" aria-hidden="true"></i> Ampliar</span
            >
          </button>
        </div>
        <article
          class="gcc-dataviz__info"
          :aria-live="paused ? 'polite' : 'off'"
          aria-labelledby="gcc-dataviz-product-title"
        >
          <div class="gcc-dataviz__tags">
            <span>{{ current.product.tipo_informacion || 'Visualización' }}</span
            ><span
              :class="{ 'gcc-dataviz__tag--pending': !readyStates.has(current.product.estado) }"
              >{{ current.product.estado }}</span
            >
          </div>
          <h2 id="gcc-dataviz-product-title">{{ current.product.titulo }}</h2>
          <p class="gcc-dataviz__description">
            {{ current.product.descripcion || 'Descripción no disponible en el catálogo.' }}
          </p>
          <dl class="gcc-dataviz__metadata">
            <div>
              <dt><i class="bi bi-layout-text-window" aria-hidden="true"></i> Tipo</dt>
              <dd>{{ current.product.tipo || 'Por especificar' }}</dd>
            </div>
            <div>
              <dt><i class="bi bi-display" aria-hidden="true"></i> Plataforma</dt>
              <dd>{{ current.product.plataforma || 'Por especificar' }}</dd>
            </div>
          </dl>
          <a
            v-if="safeUrl(current.product.url)"
            class="gcc-dataviz__open"
            :href="safeUrl(current.product.url)"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="'Abrir visualización: ' + current.product.titulo + ' (nueva pestaña)'"
            >Abrir visualización <i class="bi bi-arrow-up-right" aria-hidden="true"></i
          ></a>
        </article>
      </div>

      <footer class="gcc-dataviz__controls">
        <div class="gcc-dataviz__playback">
          <button
            class="gcc-dataviz__button"
            type="button"
            aria-label="Visualización anterior"
            :disabled="slides.length < 2"
            @click="move(-1)"
          >
            ← <span>Anterior</span>
          </button>
          <button
            class="gcc-dataviz__button gcc-dataviz__button--play"
            type="button"
            :aria-label="
              paused ? 'Reanudar carrusel de visualizaciones' : 'Pausar carrusel de visualizaciones'
            "
            :aria-pressed="paused"
            @click="paused = !paused"
          >
            <i :class="paused ? 'bi bi-play-fill' : 'bi bi-pause-fill'" aria-hidden="true"></i
            >{{ paused ? 'Reanudar' : 'Pausar' }}
          </button>
          <span class="gcc-dataviz__position" :aria-live="paused ? 'polite' : 'off'"
            >{{ slideIndex + 1 }} / {{ slides.length }}</span
          >
          <button
            class="gcc-dataviz__button"
            type="button"
            aria-label="Visualización siguiente"
            :disabled="slides.length < 2"
            @click="move(1)"
          >
            <span>Siguiente</span> →
          </button>
        </div>
        <div class="gcc-dataviz__jump">
          <label for="gcc-dataviz-selector">Ir a un producto</label
          ><select
            id="gcc-dataviz-selector"
            :value="current.product.id"
            @change="selectProduct($event.target.value)"
          >
            <option v-for="product in products" :key="product.id" :value="product.id">
              {{ product.titulo }}
            </option>
          </select>
        </div>
      </footer>
      <p class="gcc-dataviz__note">
        Productos de uso público, seleccionados por año de elaboración. Se conserva el estado de
        cada producto.
        <span v-if="current.product.imagenes.length > 1"
          >Imagen {{ current.imageIndex + 1 }} de {{ current.product.imagenes.length }} de este
          producto.</span
        >
      </p>

      <dialog
        ref="dialog"
        class="gcc-dataviz__dialog"
        aria-labelledby="gcc-dataviz-dialog-title"
        @close="dialogOpen = false"
        @click="closeOnBackdrop"
        @keydown.left.prevent="move(-1)"
        @keydown.right.prevent="move(1)"
      >
        <header>
          <h2 id="gcc-dataviz-dialog-title">{{ current.product.titulo }}</h2>
          <button class="gcc-dataviz__button" type="button" autofocus @click="dialog.close()">
            Cerrar ×
          </button>
        </header>
        <img v-if="!imageFailed" :src="imageUrl" :alt="current.image.alt" />
        <p v-else>Imagen no disponible.</p>
        <footer>
          <button
            class="gcc-dataviz__button"
            type="button"
            aria-label="Visualización anterior ampliada"
            @click="move(-1)"
          >
            ← Anterior</button
          ><span>{{ current.product.plataforma }} · {{ current.product.estado }}</span
          ><button
            class="gcc-dataviz__button"
            type="button"
            aria-label="Visualización siguiente ampliada"
            @click="move(1)"
          >
            Siguiente →
          </button>
        </footer>
      </dialog>
    </div>
  </section>
</template>

<style scoped>
.gcc-dataviz {
  --dv-accent: var(--gcc-green-dark);
  --dv-stage-height: clamp(20rem, calc(100svh - 18rem), 34rem);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--gcc-section-gap);
  min-height: var(--gcc-slide-height, 100svh);
  padding: var(--gcc-slide-padding-y) var(--gcc-slide-padding-x);
}
.gcc-dataviz__heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}
.gcc-dataviz__eyebrow {
  margin: 0 0 0.35rem;
  color: var(--dv-accent);
  font-size: 0.75rem;
  font-weight: 900;
}
h1 {
  margin: 0;
  font-size: var(--gcc-title-size);
  font-weight: 1000;
  line-height: 1.1;
  letter-spacing: -0.035em;
}
.gcc-dataviz__intro {
  margin: 0.35rem 0 0;
  color: #64615e;
  font-size: 0.9375rem;
  font-weight: 700;
}
.gcc-dataviz__metrics {
  display: flex;
  gap: clamp(1rem, 2.1cqw, 2rem);
  margin: 0;
}
.gcc-dataviz__metrics > div {
  padding-left: 0.75rem;
  border-left: 2px solid var(--gcc-green);
}
.gcc-dataviz__metrics dd {
  margin: 0;
  color: var(--dv-accent);
  font-size: 2rem;
  font-weight: 1000;
  line-height: 1.1;
}
.gcc-dataviz__metrics dt {
  margin-top: 0.25rem;
  font-size: 0.75rem;
  font-weight: 700;
}
.gcc-dataviz__stage {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
  gap: clamp(1.25rem, 2.5cqw, 2.5rem);
  align-items: stretch;
}
.gcc-dataviz__preview {
  display: flex;
  flex-direction: column;
  height: var(--dv-stage-height);
  min-width: 0;
  overflow: hidden;
  border: 1px solid rgb(var(--gcc-green-dark-rgb) / 16%);
  border-radius: 0.85rem;
  background: var(--gcc-green-surface);
}
.gcc-dataviz__preview-heading {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.6rem 0.85rem;
  border-bottom: 1px solid rgb(var(--gcc-green-dark-rgb) / 12%);
  color: var(--dv-accent);
  font-size: 0.75rem;
  font-weight: 800;
}
.gcc-dataviz__preview-heading i {
  margin-right: 0.35rem;
}
.gcc-dataviz__image-button {
  position: relative;
  flex: 1;
  display: grid;
  place-items: center;
  min-height: 0;
  width: 100%;
  padding: 0;
  border: 0;
  background: #fafaf7;
  cursor: zoom-in;
}
.gcc-dataviz__image-button img {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 0;
  position: absolute;
  inset: 0;
  object-fit: contain;
}
.gcc-dataviz__enlarge {
  position: absolute;
  right: 0.75rem;
  bottom: 0.75rem;
  padding: 0.35rem 0.6rem;
  border: 1px solid rgb(var(--gcc-green-dark-rgb) / 15%);
  border-radius: 0.4rem;
  background: rgb(243 240 235 / 92%);
  color: var(--dv-accent);
  font-size: 0.75rem;
  font-weight: 800;
}
.gcc-dataviz__missing {
  display: grid;
  gap: 0.5rem;
  justify-items: center;
  color: #64615e;
  font-size: 0.9375rem;
}
.gcc-dataviz__missing i {
  font-size: 2rem;
}
.gcc-dataviz__info {
  max-height: var(--dv-stage-height);
  min-width: 0;
  padding-right: 0.5rem;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--gcc-green-border) transparent;
}
.gcc-dataviz__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 0.65rem;
}
.gcc-dataviz__tags > span {
  padding: 0.25rem 0.6rem;
  border-radius: 2rem;
  background: var(--gcc-green-soft);
  color: var(--dv-accent);
  font-size: 0.6875rem;
  font-weight: 900;
}
.gcc-dataviz__tags > .gcc-dataviz__tag--pending {
  background: #f6e4ae;
  color: #755600;
}
h2 {
  margin: 0 0 0.7rem;
  font-size: clamp(1.25rem, 2cqw, 1.875rem);
  font-weight: 1000;
  line-height: 1.15;
  letter-spacing: -0.025em;
  text-wrap: pretty;
}
.gcc-dataviz__description {
  margin: 0;
  font-size: clamp(0.875rem, 1.2cqw, 1.0625rem);
  font-weight: 600;
  line-height: 1.5;
}
.gcc-dataviz__metadata {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 1rem;
  margin: 1rem 0 0.75rem;
  padding-top: 0.8rem;
  border-top: 1px solid rgb(67 67 66 / 15%);
}
.gcc-dataviz__metadata dt {
  color: #64615e;
  font-size: 0.6875rem;
  font-weight: 700;
}
.gcc-dataviz__metadata dt i {
  margin-right: 0.25rem;
}
.gcc-dataviz__metadata dd {
  margin: 0.3rem 0 0;
  font-size: 0.8125rem;
  font-weight: 900;
  line-height: 1.3;
}
.gcc-dataviz__open {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  color: var(--dv-accent);
  font-size: 0.875rem;
  font-weight: 900;
  text-underline-offset: 3px;
}
.gcc-dataviz__controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem 1.5rem;
  margin-top: 1rem;
}
.gcc-dataviz__playback {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.gcc-dataviz__button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  min-width: 2.75rem;
  min-height: 2.75rem;
  padding: 0.45rem 0.7rem;
  border: 1px solid rgb(var(--gcc-green-dark-rgb) / 25%);
  border-radius: 0.5rem;
  background: transparent;
  color: var(--dv-accent);
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 800;
  cursor: pointer;
}
.gcc-dataviz__button:hover {
  background: rgb(var(--gcc-green-rgb) / 8%);
}
.gcc-dataviz__button:disabled {
  opacity: 0.5;
  cursor: default;
}
.gcc-dataviz__button--play {
  background: var(--gcc-green-soft);
}
.gcc-dataviz__position {
  min-width: 3rem;
  text-align: center;
  font-size: 0.75rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}
.gcc-dataviz__jump {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex: 1;
  max-width: 38rem;
  min-width: 0;
}
.gcc-dataviz__jump label {
  flex-shrink: 0;
  font-size: 0.75rem;
  font-weight: 800;
}
.gcc-dataviz__jump select {
  min-width: 0;
  width: 100%;
  min-height: 2.75rem;
  padding: 0.5rem;
  border: 1px solid rgb(67 67 66 / 20%);
  border-radius: 0.4rem;
  background: var(--gcc-background);
  color: var(--gcc-ink);
  font: inherit;
  font-size: 0.8125rem;
  text-overflow: ellipsis;
}
.gcc-dataviz__note {
  margin: 0.75rem 0 0;
  color: #64615e;
  font-size: 0.6875rem;
  line-height: 1.4;
}
.gcc-dataviz :is(button, a, select):focus-visible {
  outline: 2px solid var(--dv-accent);
  outline-offset: 3px;
}
.gcc-dataviz__dialog {
  width: min(76rem, calc(100% - 2rem));
  max-height: calc(100svh - 2rem);
  margin: auto;
  padding: clamp(1rem, 2vw, 1.5rem);
  overflow: auto;
  border: 0;
  border-radius: 0.85rem;
  background: var(--gcc-background);
  color: var(--gcc-ink);
  font-family: inherit;
}
.gcc-dataviz__dialog::backdrop {
  background: rgb(27 35 30 / 75%);
  backdrop-filter: blur(6px);
}
.gcc-dataviz__dialog > header,
.gcc-dataviz__dialog > footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}
.gcc-dataviz__dialog h2 {
  margin: 0;
  font-size: 1.125rem;
}
.gcc-dataviz__dialog > img {
  display: block;
  width: 100%;
  height: min(70svh, 48rem);
  margin-block: 0.75rem;
  object-fit: contain;
}
.gcc-dataviz__dialog > footer > span {
  font-size: 0.75rem;
}
.gcc-dataviz-image-enter-active,
.gcc-dataviz-image-leave-active {
  transition: opacity 150ms ease;
}
.gcc-dataviz-image-enter-from,
.gcc-dataviz-image-leave-to {
  opacity: 0;
}
@container (max-width: 850px) {
  .gcc-dataviz {
    justify-content: flex-start;
  }
  .gcc-dataviz__stage {
    grid-template-columns: minmax(0, 1fr);
  }
  .gcc-dataviz__preview {
    height: auto;
  }
  .gcc-dataviz__image-button {
    flex: auto;
    aspect-ratio: 16 / 9;
  }
  .gcc-dataviz__info {
    max-height: none;
    overflow: visible;
  }
  .gcc-dataviz__jump {
    flex-basis: 100%;
    max-width: none;
  }
}
@container (max-width: 520px) {
  .gcc-dataviz__metrics {
    flex-wrap: wrap;
    gap: 1rem;
  }
  .gcc-dataviz__metrics dd {
    font-size: 1.75rem;
  }
  .gcc-dataviz__playback {
    flex-wrap: wrap;
  }
  .gcc-dataviz__button:not(.gcc-dataviz__button--play) > span {
    display: none;
  }
  .gcc-dataviz__jump {
    flex-wrap: wrap;
  }
  .gcc-dataviz__metadata {
    grid-template-columns: minmax(0, 1fr);
  }
  .gcc-dataviz__dialog > header,
  .gcc-dataviz__dialog > footer {
    flex-wrap: wrap;
  }
}
@media (prefers-reduced-motion: reduce) {
  .gcc-dataviz-image-enter-active,
  .gcc-dataviz-image-leave-active {
    transition: none;
  }
}
</style>
