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
const axes = computed(() => data.value?.enfoque?.ejes ?? [])
const sources = computed(() => data.value?.enfoque?.fuentes ?? [])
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
      <span class="gcc-calle__page" aria-label="Diapositiva 2 de 5 de Datos a la Calle"
        >02 / 05</span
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
          <h2>Cinco ejes de conversación.<br /><strong>Un diálogo con la ciudad.</strong></h2>
          <p>
            Enfocamos la estrategia en tres módulos de la Encuesta Bienal de Culturas (EBC) y en los
            impactos de la transformación digital, junto con el orgullo, la cultura y la ciudad a la
            salida de los festivales Al Parque. Estos temas se convierten en preguntas y dispositivos
            para conversar con la ciudadanía y recoger sus experiencias.
          </p>
          <ul class="gcc-calle-intro__axes" :aria-label="axes.length + ' ejes de conversación'">
            <li v-for="axis in axes" :key="axis.id">
              <p class="gcc-calle-intro__axis-tag">
                <i :class="['bi', axis.icono]" aria-hidden="true"></i>{{ axis.sigla }}
              </p>
              <h3>{{ axis.titulo }}</h3>
              <p>{{ axis.descripcion }}</p>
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

      <footer class="gcc-calle__footer">
        <span class="gcc-calle-intro__sources"
          >Fuentes:
          <a
            v-for="source in sources"
            :key="source.id"
            :href="source.url"
            target="_blank"
            rel="noopener noreferrer"
            >{{ source.id === 'ebc' ? 'Módulos EBC' : 'Transformación digital' }} ↗</a
          >
        </span>
        <RouterLink
          :to="{ path: route.path, query: { ...route.query, seccion: 'datos-calle-activaciones' } }"
          >Ver las activaciones →</RouterLink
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
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  align-items: center;
  gap: clamp(1.25rem, 2.5cqw, 2.5rem);
}
.gcc-calle-intro__copy h2 {
  margin: 0 0 0.75rem;
  font-size: clamp(1.25rem, 1.8cqw, 1.75rem);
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
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.5;
}
.gcc-calle-intro__axes {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem;
  margin: 0.85rem 0 0;
  padding: 0;
  list-style: none;
}
.gcc-calle-intro__axes li {
  min-width: 0;
  padding: 0.75rem;
  border: 1px solid rgb(var(--gcc-green-dark-rgb) / 18%);
  border-radius: 0.65rem;
  background: rgb(255 255 255 / 45%);
}
.gcc-calle-intro__axes li:last-child:nth-child(odd) {
  grid-column: 1 / -1;
}
.gcc-calle-intro__axes h3 {
  margin: 0.35rem 0;
  font-size: 1rem;
  font-weight: 1000;
  line-height: 1.2;
}
.gcc-calle-intro__axes p {
  font-size: 0.75rem;
  color: #5a5855;
  line-height: 1.4;
}
.gcc-calle-intro__axes .gcc-calle-intro__axis-tag {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--calle-accent);
  font-size: 0.6875rem;
  font-weight: 900;
}
.gcc-calle-intro__sources {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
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
  background: var(--gcc-green-soft);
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
  .gcc-calle-intro__photo button {
    height: 24rem;
  }
}
@container (max-width: 520px) {
  .gcc-calle-intro__axes {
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
}
</style>
