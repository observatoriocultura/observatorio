<template>
  <section
    class="gcc-eventos"
    :class="{ 'gcc-eventos--categories': mostrarCategorias }"
    :style="colorSeccion ? { '--gcc-event-section-color': colorSeccion } : undefined"
    aria-labelledby="gcc-eventos-titulo"
  >
    <header class="gcc-eventos__heading">
      <i v-if="icono" class="bi gcc-eventos__section-icon" :class="icono" aria-hidden="true"></i>
      <div class="gcc-eventos__heading-text">
        <h1 id="gcc-eventos-titulo" class="gcc-eventos__title">{{ titulo }}</h1>
        <p class="gcc-eventos__subtitle">{{ subtitulo }}</p>
      </div>
    </header>

    <p v-if="loading" class="gcc-eventos__status" role="status">Cargando eventos…</p>
    <div v-else-if="error" class="gcc-eventos__status" role="alert">
      <p>{{ error }}</p>
      <button type="button" class="gcc-eventos__button" @click="loadEventos">
        Volver a intentar
      </button>
    </div>
    <p v-else-if="!slides.length" class="gcc-eventos__status">
      No hay fotografías disponibles para los eventos seleccionados.
    </p>

    <div
      v-else
      class="gcc-eventos__carousel"
      role="region"
      aria-roledescription="carrusel"
      :aria-label="titulo + ' de 2026'"
    >
      <ul
        v-if="mostrarCategorias && categories.length"
        class="gcc-eventos__categories"
        aria-label="Categorías de los eventos"
      >
        <li
          v-for="category in categories"
          :key="category"
          class="gcc-eventos__category"
          :class="{ 'is-active': category === currentCategory }"
          :aria-current="category === currentCategory ? 'true' : undefined"
        >
          <span class="gcc-eventos__category-dot" aria-hidden="true"></span>
          {{ category }}
        </li>
      </ul>
      <div class="gcc-eventos__stage">
        <ComiteGccGaleria
          :foto="currentSlide.foto"
          :nombre-evento="currentSlide.evento.nombre"
          @navigate="moveSlide"
          @dialog-change="dialogOpen = $event"
        />

        <article class="gcc-eventos__info" aria-labelledby="gcc-evento-nombre">
          <p class="gcc-eventos__team">
            {{ currentSlide.evento.equipo || 'Equipo por confirmar' }}
          </p>
          <h2 id="gcc-evento-nombre" class="gcc-eventos__event-title">
            {{ currentSlide.evento.nombre }}
          </h2>
          <div class="gcc-eventos__metadata">
            <p>
              <span class="bi bi-calendar3" aria-hidden="true"></span>
              <time v-if="currentSlide.evento.fecha" :datetime="currentSlide.evento.fecha">{{
                formatDate(currentSlide.evento.fecha)
              }}</time>
              <span v-else>Fecha por confirmar</span>
            </p>
            <p v-if="currentSlide.evento.lugar">
              <span class="bi bi-geo-alt" aria-hidden="true"></span>{{ currentSlide.evento.lugar }}
            </p>
          </div>
          <p v-if="currentSlide.evento.descripcion" class="gcc-eventos__description">
            {{ currentSlide.evento.descripcion }}
          </p>
          <div v-if="eventLinks.length" class="gcc-eventos__links">
            <a
              v-for="link in eventLinks"
              :key="link.url"
              :href="link.url"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="
                link.label + ' de ' + currentSlide.evento.nombre + ' (abre en otra pestaña)'
              "
              >{{ link.label }} <span aria-hidden="true">↗</span></a
            >
          </div>
        </article>
      </div>

      <footer class="gcc-eventos__footer">
        <div class="gcc-eventos__controls">
          <button
            type="button"
            class="gcc-eventos__button"
            aria-label="Imagen anterior"
            :disabled="slides.length < 2"
            @click="moveSlide(-1)"
          >
            <span aria-hidden="true">←</span
            ><span class="gcc-eventos__control-label"> Anterior</span>
          </button>
          <button
            type="button"
            class="gcc-eventos__playback"
            :aria-label="paused ? 'Reanudar carrusel' : 'Pausar carrusel'"
            :aria-pressed="paused"
            @click="paused = !paused"
          >
            <span :class="paused ? 'bi bi-play-fill' : 'bi bi-pause-fill'" aria-hidden="true"></span
            >{{ paused ? 'Reanudar' : 'Pausar' }}
          </button>
          <p class="gcc-eventos__position" :aria-live="paused ? 'polite' : 'off'">
            {{ slideIndex + 1 }} / {{ slides.length
            }}<span v-if="currentSlide.foto">
              · Foto {{ currentSlide.photoIndex + 1 }} /
              {{ currentSlide.evento.fotos.length }}</span
            >
          </p>
          <button
            type="button"
            class="gcc-eventos__button"
            aria-label="Imagen siguiente"
            :disabled="slides.length < 2"
            @click="moveSlide(1)"
          >
            <span class="gcc-eventos__control-label">Siguiente </span
            ><span aria-hidden="true">→</span>
          </button>
        </div>
        <div class="gcc-eventos__jump">
          <label for="gcc-eventos-selector">Ir a un evento</label>
          <select
            id="gcc-eventos-selector"
            :value="currentSlide.evento.evento_id"
            @change="selectEvent(Number($event.target.value))"
          >
            <option
              v-for="event in orderedEvents"
              :key="event.evento_id"
              :value="event.evento_id"
              :disabled="!event.fotos.length"
            >
              {{ event.nombre }}{{ !event.fotos.length ? ' · Sin fotografías visibles' : '' }}
            </option>
          </select>
        </div>
      </footer>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import ComiteGccGaleria from './ComiteGccGaleria.vue'

const props = defineProps({
  icono: { type: String, default: '' },
  colorSeccion: { type: String, default: '' },
  filtroCategoria2: { type: String, default: '' },
  mostrarCategorias: { type: Boolean, default: false },
  titulo: { type: String, default: 'Eventos' },
  subtitulo: { type: String, default: 'La ciudad como interlocutora' },
  filtroDatosCalle: {
    type: String,
    default: 'No',
    validator: (value) => ['Sí', 'No'].includes(value),
  },
})

const DATA_URL = import.meta.env.BASE_URL + 'content/2026/comite_gestion_conocimiento_2/data/'
const SLIDE_DURATION = 3000
const eventos = ref([])
const galeria = ref([])
const visiblePhotos = computed(() =>
  galeria.value.filter((photo) => photo.display !== 0 && photo.display !== '0'),
)
const slideIndex = ref(0)
const paused = ref(false)
const dialogOpen = ref(false)
const loading = ref(true)
const error = ref('')
let requestController
let slideTimer

const dateFormatter = new Intl.DateTimeFormat('es-CO', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})
const formatDate = (date) => dateFormatter.format(new Date(date + 'T12:00:00Z'))
const orderedEvents = computed(() => {
  const photos = new Map()
  for (const photo of visiblePhotos.value) {
    if (!photos.has(photo.evento_id)) photos.set(photo.evento_id, [])
    photos.get(photo.evento_id).push(photo)
  }
  return eventos.value
    .filter((event) =>
      props.filtroCategoria2
        ? event.categoria_2 === props.filtroCategoria2
        : event.es_datos_a_la_calle === props.filtroDatosCalle,
    )
    .map((event) => ({
      ...event,
      fotos: (photos.get(event.evento_id) || []).sort((a, b) =>
        a.consecutivo_letra.localeCompare(b.consecutivo_letra),
      ),
    }))
    .sort(
      (a, b) => (a.fecha || '9999').localeCompare(b.fecha || '9999') || a.evento_id - b.evento_id,
    )
})
const eventsById = computed(
  () => new Map(orderedEvents.value.map((event) => [event.evento_id, event])),
)
// El recorrido parte exclusivamente de las fotos; no se crean diapositivas para eventos sin imágenes.
const slides = computed(() => {
  const playlist = visiblePhotos.value
    .filter((foto) => eventsById.value.has(foto.evento_id))
    .map((foto) => {
      const evento = eventsById.value.get(foto.evento_id)
      return {
        evento,
        foto,
        photoIndex: evento.fotos.findIndex((photo) => photo.archivo_id === foto.archivo_id),
      }
    })
  for (let index = playlist.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[playlist[index], playlist[randomIndex]] = [playlist[randomIndex], playlist[index]]
  }
  return playlist
})
const currentSlide = computed(() => slides.value[slideIndex.value])
const categoryOf = (event) =>
  typeof event?.categoria_1 === 'string' ? event.categoria_1.trim() : ''
const categories = computed(() => [...new Set(orderedEvents.value.map(categoryOf).filter(Boolean))])
const currentCategory = computed(() => categoryOf(currentSlide.value?.evento))
const eventLinks = computed(() => {
  if (!currentSlide.value) return []
  const event = currentSlide.value.evento
  const links = []
  const video = safeUrl(event.url_streaming)
  if (video) links.push({ label: 'Ver transmisión', url: video })
  const folders = event.url_carpeta.split(/\s+/).map(safeUrl).filter(Boolean)
  folders.forEach((url, index) =>
    links.push({ label: folders.length > 1 ? 'Respaldo ' + (index + 1) : 'Ver respaldo', url }),
  )
  return links
})

function safeUrl(value) {
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : ''
  } catch {
    return ''
  }
}

function restartTimer() {
  clearTimeout(slideTimer)
  if (
    loading.value ||
    error.value ||
    slides.value.length < 2 ||
    paused.value ||
    dialogOpen.value ||
    document.hidden
  )
    return
  slideTimer = setTimeout(() => moveSlide(1), SLIDE_DURATION)
}

function moveSlide(direction) {
  if (!slides.value.length) return
  slideIndex.value = (slideIndex.value + direction + slides.value.length) % slides.value.length
  restartTimer()
}

function selectEvent(id) {
  const index = slides.value.findIndex((slide) => slide.evento.evento_id === id)
  if (index >= 0) slideIndex.value = index
  restartTimer()
}

watch([paused, dialogOpen], restartTimer)

function validateData(events, photos) {
  if (!Array.isArray(events) || !Array.isArray(photos)) throw new Error('Datos no válidos')
  const eventIds = new Set(events.map((event) => event?.evento_id))
  const photoIds = new Set(photos.map((photo) => photo?.archivo_id))
  if (
    eventIds.size !== events.length ||
    photoIds.size !== photos.length ||
    events.some(
      (event) =>
        !event ||
        !Number.isInteger(event.evento_id) ||
        event.evento_id < 1 ||
        !Number.isInteger(event.cantidad_galeria) ||
        event.cantidad_galeria < 0 ||
        typeof event.nombre !== 'string' ||
        !event.nombre.trim() ||
        [
          'fecha',
          'descripcion',
          'lugar',
          'equipo',
          'url_carpeta',
          'url_streaming',
          'es_datos_a_la_calle',
        ].some((field) => typeof event[field] !== 'string') ||
        (event.fecha &&
          (!/^\d{4}-\d{2}-\d{2}$/.test(event.fecha) || Number.isNaN(Date.parse(event.fecha)))),
    ) ||
    photos.some(
      (photo) =>
        !photo ||
        !Number.isInteger(photo.archivo_id) ||
        photo.archivo_id < 1 ||
        !eventIds.has(photo.evento_id) ||
        typeof photo.nombre_archivo !== 'string' ||
        !/^\d{2}-[a-z]\.(?:jpg|jpeg|png|webp|avif)$/i.test(photo.nombre_archivo) ||
        typeof photo.consecutivo_letra !== 'string' ||
        photo.nombre_archivo.charAt(3) !== photo.consecutivo_letra ||
        Number(photo.nombre_archivo.slice(0, 2)) !== photo.evento_id,
    )
  )
    throw new Error('Datos no válidos')
}

async function loadEventos() {
  requestController?.abort()
  clearTimeout(slideTimer)
  const controller = new AbortController()
  requestController = controller
  loading.value = true
  error.value = ''
  try {
    const [events, photos] = await Promise.all(
      ['eventos.json', 'galeria_eventos.json'].map(async (file) => {
        const response = await fetch(DATA_URL + file, { signal: controller.signal })
        if (!response.ok) throw new Error('No se pudo cargar el contenido')
        return response.json()
      }),
    )
    validateData(events, photos)
    eventos.value = events
    galeria.value = photos
    slideIndex.value = 0
  } catch (loadError) {
    if (loadError.name !== 'AbortError')
      error.value = 'No se pudieron cargar los eventos y sus fotografías. Intenta nuevamente.'
  } finally {
    if (requestController === controller) {
      loading.value = false
      restartTimer()
    }
  }
}

onMounted(() => {
  document.addEventListener('visibilitychange', restartTimer)
  loadEventos()
})
onBeforeUnmount(() => {
  clearTimeout(slideTimer)
  requestController?.abort()
  document.removeEventListener('visibilitychange', restartTimer)
})
</script>

<style scoped>
.gcc-eventos {
  min-height: var(--gcc-slide-height, 100svh);
  padding: var(--gcc-slide-padding-y) var(--gcc-slide-padding-x);
}
.gcc-eventos__heading {
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  gap: 1rem;
  margin-bottom: var(--gcc-section-gap);
}
.gcc-eventos__heading-text {
  min-width: 0;
}
.gcc-eventos__section-icon {
  flex-shrink: 0;
  color: var(--gcc-event-section-color, var(--gcc-purple));
  font-size: clamp(2.5rem, 4.5cqw, 4rem);
  line-height: 1;
}
.gcc-eventos__title {
  margin: 0;
  font-size: var(--gcc-title-size);
  font-weight: 1000;
  letter-spacing: -0.025em;
  line-height: 1.1;
}
.gcc-eventos__subtitle {
  margin: 0.3em 0 0;
  color: var(--gcc-event-section-color, var(--gcc-purple));
  font-size: var(--gcc-subtitle-size);
  font-weight: 900;
  line-height: 1.3;
}
.gcc-eventos__stage {
  --gcc-event-overlay-space: clamp(23rem, 39%, 31rem);
  position: relative;
  display: grid;
  grid-template-areas: 'image';
  min-height: clamp(20rem, calc(100svh - 17.5rem), 38rem);
  overflow: hidden;
  border-radius: 0.5rem;
  background: #e6e0d9;
  isolation: isolate;
}
.gcc-eventos__categories {
  display: flex;
  align-items: stretch;
  gap: 0.65rem;
  margin: 0 0 0.8rem;
  padding: 0;
  list-style: none;
}
.gcc-eventos__category {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  flex: 1;
  min-width: 0;
  min-height: 3rem;
  padding: 0.6rem 0.75rem;
  border: 1px solid rgb(67 67 66 / 20%);
  border-radius: 0.5rem;
  color: #68645f;
  font-size: 0.8125rem;
  font-weight: 700;
  line-height: 1.3;
}
.gcc-eventos__category.is-active {
  border-color: var(--gcc-green-dark);
  background: var(--gcc-green-dark);
  color: white;
  font-weight: 900;
}
.gcc-eventos__category-dot {
  flex-shrink: 0;
  width: 0.45rem;
  height: 0.45rem;
  border: 1px solid currentColor;
  border-radius: 50%;
}
.gcc-eventos__category.is-active .gcc-eventos__category-dot {
  background: currentColor;
}
.gcc-eventos--categories .gcc-eventos__stage {
  min-height: clamp(18rem, calc(100svh - 21.5rem), 34rem);
}
.gcc-eventos__info {
  z-index: 1;
  grid-area: image;
  justify-self: end;
  align-self: center;
  width: calc(var(--gcc-event-overlay-space) - 2rem);
  min-width: 0;
  margin: 1rem;
  padding: clamp(1rem, 1.6cqw, 1.5rem);
  border: 1px solid rgb(255 255 255 / 65%);
  border-radius: 0.5rem;
  background: rgb(243 240 235 / 96%);
  box-shadow: 0 0.5rem 2rem rgb(33 25 40 / 12%);
}
@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .gcc-eventos__info {
    background: rgb(243 240 235 / 88%);
    -webkit-backdrop-filter: blur(18px) saturate(1.15);
    backdrop-filter: blur(18px) saturate(1.15);
  }
}
.gcc-eventos__team {
  margin: 0 0 0.625rem;
  color: var(--gcc-purple);
  font-size: 0.8125rem;
  font-weight: 900;
}
.gcc-eventos__event-title {
  margin: 0;
  font-size: clamp(1.375rem, 2.05cqw, 1.875rem);
  font-weight: 1000;
  line-height: 1.15;
  letter-spacing: -0.025em;
  text-wrap: pretty;
}
.gcc-eventos__metadata {
  display: grid;
  gap: 0.375rem;
  margin-block: 0.875rem;
  padding-left: 0.75rem;
  border-left: 2px solid var(--gcc-green);
  font-size: 0.8125rem;
  font-weight: 800;
  line-height: 1.4;
}
.gcc-eventos__metadata p {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  margin: 0;
}
.gcc-eventos__metadata .bi {
  flex-shrink: 0;
  color: var(--gcc-purple);
}
.gcc-eventos__description {
  margin: 0;
  color: #504d4a;
  font-size: clamp(0.9375rem, 1.15cqw, 1rem);
  font-weight: 600;
  line-height: 1.45;
}
.gcc-eventos__links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin-top: 0.875rem;
}
.gcc-eventos__links a {
  color: var(--gcc-purple);
  font-size: 0.8125rem;
  font-weight: 900;
  text-underline-offset: 0.2em;
}
.gcc-eventos__footer {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.5rem;
  margin-top: 0.75rem;
}
.gcc-eventos__controls {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1;
  min-width: 0;
}
.gcc-eventos__button {
  flex-shrink: 0;
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid rgb(112 60 165 / 25%);
  border-radius: 0.25rem;
  background: transparent;
  color: var(--gcc-purple);
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 800;
}
.gcc-eventos__button:hover:enabled {
  background: rgb(112 60 165 / 7%);
}
.gcc-eventos__button:disabled {
  opacity: 0.35;
}
.gcc-eventos__playback {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  flex-shrink: 0;
  min-height: 2.75rem;
  padding: 0.5rem;
  border: 0;
  background: transparent;
  color: var(--gcc-purple);
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 800;
}
.gcc-eventos__playback .bi {
  font-size: 1.125rem;
}
.gcc-eventos__position {
  flex: 1;
  margin: 0;
  color: #64615e;
  font-size: 0.75rem;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.gcc-eventos__jump {
  width: min(27rem, 40%);
  min-width: 0;
}
.gcc-eventos__jump label {
  display: block;
  margin-bottom: 0.375rem;
  color: #64615e;
  font-size: 0.75rem;
  font-weight: 700;
}
.gcc-eventos__jump select {
  width: 100%;
  min-height: 2.75rem;
  padding: 0.5rem;
  border: 1px solid rgb(67 67 66 / 20%);
  border-radius: 0.25rem;
  background: transparent;
  color: var(--gcc-ink);
  font: inherit;
  font-size: 0.8125rem;
}
.gcc-eventos__status {
  padding-block: 2rem;
}
button:focus-visible,
select:focus-visible,
a:focus-visible {
  outline: 2px solid var(--gcc-purple);
  outline-offset: 2px;
}
@container (max-width: 800px) {
  .gcc-eventos__category {
    padding: 0.5rem;
    font-size: 0.75rem;
  }
  .gcc-eventos__category-dot {
    display: none;
  }
  .gcc-eventos__stage {
    --gcc-event-overlay-space: 0px;
    --gcc-event-photo-height: clamp(20rem, 52svh, 30rem);
  }
  .gcc-eventos__info {
    justify-self: stretch;
    align-self: end;
    width: auto;
    margin: calc(var(--gcc-event-photo-height) + 1rem) 1rem 1rem;
    padding: 1rem;
  }
  .gcc-eventos__footer {
    flex-direction: column;
    align-items: stretch;
    gap: 0.875rem;
  }
  .gcc-eventos__jump {
    width: 100%;
  }
  .gcc-eventos__control-label {
    display: none;
  }
  .gcc-eventos__controls {
    gap: 0.375rem;
  }
  .gcc-eventos__position {
    font-size: 0.6875rem;
  }
}
</style>
