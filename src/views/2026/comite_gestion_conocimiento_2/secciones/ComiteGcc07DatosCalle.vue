<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { photoUrl, useDatosCalle } from '../composables/useDatosCalle.js'
import '../styles/datosCalle.css'

const route = useRoute()
const { data, loading, error, load } = useDatosCalle()
const index = ref(3)
const dialog = ref(null)
const imageFailed = ref(false)
const photos = computed(() => data.value?.fotos ?? [])
const photo = computed(() => photos.value[index.value] ?? photos.value[0])
const device = computed(() => photos.value.find((item) => item.archivo === '2026-dalc-a.png'))
const actions = [
  { icon: 'bi-bar-chart', title: 'Acercar los datos a la vida cotidiana' },
  { icon: 'bi-chat-square-text', title: 'Abrir conversaciones y conectar historias' },
  { icon: 'bi-lightbulb', title: 'Recoger aprendizajes y nuevas preguntas' },
]
function movePhoto(step) {
  if (photos.value.length)
    index.value = (index.value + step + photos.value.length) % photos.value.length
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
watch(photo, () => {
  imageFailed.value = false
})
onBeforeUnmount(() => dialog.value?.close())
</script>

<template>
  <section class="gcc-calle gcc-calle-intro" aria-labelledby="gcc-calle-title">
    <header class="gcc-calle__heading">
      <div>
        <p class="gcc-calle__eyebrow">¿Qué hicimos? · Datos a la calle</p>
        <h1 id="gcc-calle-title">Datos a la <span>Calle.</span></h1>
      </div>
      <span class="gcc-calle__page" aria-label="Diapositiva 1 de 2 de Datos a la Calle"
        >01 / 02</span
      >
    </header>

    <p v-if="loading" class="gcc-calle__state" role="status">Cargando las experiencias…</p>
    <div v-else-if="error" class="gcc-calle__state" role="alert">
      <p>{{ error }}</p>
      <button class="gcc-calle__button" type="button" @click="load">Volver a intentar</button>
    </div>
    <template v-else>
      <div class="gcc-calle-intro__body">
        <div class="gcc-calle-intro__copy">
          <h2>La ciudad tiene datos.<br /><strong>Tú tienes historias.</strong></h2>
          <p>
            Llevamos los datos de Bogotá a espacios cotidianos para ponerlos en conversación con las
            experiencias de la ciudadanía. Con dispositivos participativos, invitamos a reflexionar,
            compartir historias y formular nuevas preguntas para la investigación.
          </p>
          <ul>
            <li v-for="action in actions" :key="action.icon">
              <i :class="['bi', action.icon]" aria-hidden="true"></i>
              <span>{{ action.title }}</span>
            </li>
          </ul>
        </div>

        <div
          v-if="photo"
          class="gcc-calle-intro__gallery"
          aria-label="Fotografías de la estrategia"
        >
          <figure class="gcc-calle-intro__photo">
            <button
              type="button"
              :aria-label="'Ampliar fotografía: ' + photo.titulo"
              @click="dialog.showModal()"
            >
              <span
                class="gcc-calle-intro__backdrop"
                :style="{ backgroundImage: 'url(' + photoUrl(photo) + ')' }"
                aria-hidden="true"
              ></span>
              <img
                :src="photoUrl(photo)"
                :alt="photo.alt"
                decoding="async"
                @error="imageFailed = true"
              />
              <span class="gcc-calle-intro__zoom"
                ><i class="bi bi-arrows-fullscreen" aria-hidden="true"></i
              ></span>
            </button>
            <figcaption>{{ photo.titulo }}</figcaption>
          </figure>
          <figure v-if="device && photo.archivo !== device.archivo" class="gcc-calle-intro__device">
            <img :src="photoUrl(device)" :alt="device.alt" decoding="async" />
            <figcaption>
              Un dato. Una pregunta.<br /><strong>Una forma de participar.</strong>
            </figcaption>
          </figure>
          <div class="gcc-calle-intro__controls">
            <button
              class="gcc-calle__button"
              type="button"
              aria-label="Fotografía anterior"
              @click="movePhoto(-1)"
            >
              ←
            </button>
            <span aria-live="polite" aria-atomic="true">{{ index + 1 }} / {{ photos.length }}</span>
            <button
              class="gcc-calle__button"
              type="button"
              aria-label="Fotografía siguiente"
              @click="movePhoto(1)"
            >
              →
            </button>
          </div>
          <p v-if="imageFailed" role="status">
            No se pudo cargar esta fotografía. Puedes pasar a la siguiente.
          </p>
        </div>
      </div>

      <ol class="gcc-calle-intro__ribbon" aria-label="Del dato al aprendizaje">
        <li
          v-for="(step, stepIndex) in ['Dato', 'Pregunta', 'Participación', 'Aprendizaje']"
          :key="step"
        >
          <span>{{ step }}</span
          ><i v-if="stepIndex < 3" class="bi bi-arrow-right" aria-hidden="true"></i>
        </li>
      </ol>
      <footer class="gcc-calle__footer">
        <span>Los datos son el punto de partida. La conversación es lo que sigue.</span>
        <RouterLink
          :to="{ path: route.path, query: { ...route.query, seccion: 'datos-calle-cifras' } }"
          >Ver el alcance de 2026 →</RouterLink
        >
      </footer>

      <dialog
        ref="dialog"
        class="gcc-calle__dialog gcc-calle-intro__dialog"
        aria-label="Fotografías de Datos a la Calle"
        @click="closeOnBackdrop"
        @keydown.left.prevent="movePhoto(-1)"
        @keydown.right.prevent="movePhoto(1)"
      >
        <header class="gcc-calle__dialog-header">
          <p>{{ photo?.titulo }}</p>
          <button class="gcc-calle__button" type="button" autofocus @click="dialog.close()">
            Cerrar ×
          </button>
        </header>
        <img v-if="photo" :src="photoUrl(photo)" :alt="photo.alt" />
        <div class="gcc-calle-intro__controls">
          <button
            class="gcc-calle__button"
            type="button"
            aria-label="Fotografía anterior ampliada"
            @click="movePhoto(-1)"
          >
            ← Anterior
          </button>
          <span>{{ index + 1 }} / {{ photos.length }}</span>
          <button
            class="gcc-calle__button"
            type="button"
            aria-label="Fotografía siguiente ampliada"
            @click="movePhoto(1)"
          >
            Siguiente →
          </button>
        </div>
      </dialog>
    </template>
  </section>
</template>

<style scoped>
.gcc-calle-intro {
  gap: clamp(0.75rem, 1.5svh, 1rem);
}
h1 > span {
  text-decoration: underline;
  text-decoration-color: var(--calle-yellow);
  text-decoration-thickness: 0.13em;
  text-underline-offset: 0.05em;
}
.gcc-calle-intro__body {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  align-items: center;
  gap: clamp(1.5rem, 3cqw, 3rem);
}
.gcc-calle-intro__copy h2 {
  margin: 0 0 0.75rem;
  font-size: clamp(1.25rem, 2.05cqw, 1.875rem);
  font-weight: 800;
  line-height: 1.25;
  letter-spacing: -0.025em;
}
.gcc-calle-intro__copy h2 strong {
  color: var(--calle-accent);
  font-weight: 1000;
}
.gcc-calle-intro__copy p {
  margin: 0;
  font-size: clamp(0.9375rem, 1.2cqw, 1.125rem);
  font-weight: 600;
  line-height: 1.5;
}
.gcc-calle-intro__copy ul {
  display: grid;
  gap: 0.6rem;
  margin: 1rem 0 0;
  padding: 0;
  list-style: none;
}
.gcc-calle-intro__copy li {
  display: flex;
  gap: 0.7rem;
  align-items: center;
  font-size: 0.875rem;
  font-weight: 800;
}
.gcc-calle-intro__copy li i {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 2rem;
  height: 2rem;
  border-radius: 0.6rem;
  background: #f6e4ae;
  color: #735400;
  font-size: 1.1rem;
}
.gcc-calle-intro__gallery {
  position: relative;
  min-width: 0;
  padding-right: 1.5rem;
}
.gcc-calle-intro__photo {
  margin: 0;
}
.gcc-calle-intro__photo button {
  position: relative;
  display: block;
  isolation: isolate;
  overflow: hidden;
  width: 100%;
  height: clamp(18rem, calc(100svh - 22rem), 29rem);
  padding: 0;
  border: 0;
  border-radius: 0.75rem 3rem 0.75rem 0.75rem;
  background: #e3e6dd;
  cursor: zoom-in;
}
.gcc-calle-intro__backdrop {
  position: absolute;
  z-index: -1;
  inset: -1.5rem;
  background-position: center;
  background-size: cover;
  opacity: 0.3;
  filter: blur(18px);
}
.gcc-calle-intro__photo img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.gcc-calle-intro__photo figcaption {
  max-width: calc(100% - 9rem);
  margin-top: 0.45rem;
  font-size: 0.8125rem;
  font-weight: 800;
  line-height: 1.35;
}
.gcc-calle-intro__zoom {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  padding: 0.4rem 0.6rem;
  border-radius: 0.4rem;
  background: rgb(243 240 235 / 90%);
  color: var(--calle-accent);
}
.gcc-calle-intro__device {
  position: absolute;
  right: 0;
  bottom: 3.5rem;
  width: clamp(6.5rem, 10cqw, 9rem);
  padding: 0.4rem;
  margin: 0;
  transform: rotate(4deg);
  border-radius: 0.25rem;
  background: #fffdf7;
  box-shadow: 0 5px 20px rgb(39 45 33 / 15%);
  pointer-events: none;
}
.gcc-calle-intro__device img {
  width: 100%;
  height: clamp(8rem, 15svh, 10rem);
  object-fit: contain;
}
.gcc-calle-intro__device figcaption {
  padding: 0.3rem 0.1rem;
  font-size: 0.625rem;
  line-height: 1.3;
}
.gcc-calle-intro__controls {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.75rem;
  margin-top: 0.5rem;
  font-size: 0.75rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}
.gcc-calle-intro__ribbon {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin: 0;
  padding: 0.6rem 1rem;
  border-radius: 0.6rem;
  background: #f6e4ae;
  list-style: none;
}
.gcc-calle-intro__ribbon li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex: 1;
  gap: 1rem;
  font-size: 0.875rem;
  font-weight: 900;
}
.gcc-calle-intro__ribbon li:last-child {
  flex: 0;
}
.gcc-calle-intro__dialog > img {
  display: block;
  width: 100%;
  height: min(68svh, 45rem);
  object-fit: contain;
}
@container (max-width: 850px) {
  .gcc-calle-intro__body {
    grid-template-columns: minmax(0, 1fr);
  }
  .gcc-calle-intro__copy ul {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .gcc-calle-intro__copy li {
    align-items: flex-start;
  }
  .gcc-calle-intro__photo button {
    height: 24rem;
  }
}
@container (max-width: 520px) {
  .gcc-calle-intro__copy ul {
    grid-template-columns: minmax(0, 1fr);
  }
  .gcc-calle-intro__gallery {
    padding-right: 0;
  }
  .gcc-calle-intro__device {
    display: none;
  }
  .gcc-calle-intro__photo figcaption {
    max-width: none;
  }
  .gcc-calle-intro__photo button {
    height: 21rem;
  }
  .gcc-calle-intro__ribbon {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }
  .gcc-calle-intro__ribbon li {
    font-size: 0.8125rem;
  }
}
</style>
