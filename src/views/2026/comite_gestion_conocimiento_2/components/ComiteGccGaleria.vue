<template>
  <div class="gcc-gallery">
    <div class="gcc-gallery__stage">
      <Transition name="gcc-photo">
        <div :key="foto?.archivo_id ?? 'empty'" class="gcc-gallery__frame">
          <template v-if="foto">
            <span
              class="gcc-gallery__backdrop"
              :style="{ backgroundImage: 'url(' + photoUrl + ')' }"
              aria-hidden="true"
            ></span>
            <button
              class="gcc-gallery__preview"
              type="button"
              :aria-label="'Ampliar fotografía de ' + nombreEvento"
              @click="openDialog"
            >
              <img
                :src="photoUrl"
                :alt="photoAlt"
                class="gcc-gallery__image"
                decoding="async"
                @error="imageFailed = true"
              />
              <span class="gcc-gallery__enlarge">Ampliar fotografía ↗</span>
            </button>
          </template>
          <div v-else class="gcc-gallery__empty">
            <span class="bi bi-images" aria-hidden="true"></span>
            <p>Sin fotografías registradas</p>
          </div>
        </div>
      </Transition>
    </div>
    <p v-if="imageFailed" class="gcc-gallery__error" role="status">
      No se pudo cargar esta fotografía.
    </p>

    <dialog
      ref="dialog"
      class="gcc-gallery__dialog"
      :aria-label="'Fotografía de ' + nombreEvento"
      @close="emit('dialog-change', false)"
      @click="closeOnBackdrop"
      @keydown.left.prevent="emit('navigate', -1)"
      @keydown.right.prevent="emit('navigate', 1)"
    >
      <header class="gcc-gallery__dialog-header">
        <p>{{ nombreEvento }}</p>
        <button type="button" aria-label="Cerrar fotografía" autofocus @click="dialog.close()">
          Cerrar <span aria-hidden="true">×</span>
        </button>
      </header>
      <img v-if="foto" :src="photoUrl" :alt="photoAlt" class="gcc-gallery__full-image" />
      <div v-else class="gcc-gallery__dialog-empty">
        Este evento no tiene fotografías registradas.
      </div>
      <footer class="gcc-gallery__dialog-footer">
        <button type="button" aria-label="Imagen anterior ampliada" @click="emit('navigate', -1)">
          ← Anterior
        </button>
        <button type="button" aria-label="Imagen siguiente ampliada" @click="emit('navigate', 1)">
          Siguiente →
        </button>
      </footer>
    </dialog>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  foto: { type: Object, default: null },
  nombreEvento: { type: String, required: true },
})
const emit = defineEmits(['navigate', 'dialog-change'])
const dialog = ref(null)
const imageFailed = ref(false)
const photoUrl = computed(() =>
  props.foto
    ? import.meta.env.BASE_URL +
      'content/2026/comite_gestion_conocimiento_2/images/eventos/' +
      encodeURIComponent(props.foto.nombre_archivo)
    : '',
)
const photoAlt = computed(
  () => props.nombreEvento + '. Fotografía ' + (props.foto?.consecutivo_letra || '') + '.',
)
watch(
  () => props.foto?.archivo_id,
  () => {
    imageFailed.value = false
  },
)

function openDialog() {
  dialog.value.showModal()
  emit('dialog-change', true)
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
</script>

<style scoped>
.gcc-gallery {
  position: relative;
  grid-area: image;
  min-width: 0;
  min-height: 0;
}
.gcc-gallery__stage {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 0.375rem;
  background: #e6e0d9;
  isolation: isolate;
}
.gcc-gallery__frame {
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.gcc-gallery__backdrop {
  position: absolute;
  inset: -2rem;
  background-size: cover;
  background-position: center;
  filter: blur(24px) saturate(0.7);
  opacity: 0.45;
  transform: scale(1.08);
}
.gcc-gallery__preview {
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  padding: 0;
  overflow: hidden;
  border: 0;
  background: transparent;
  cursor: zoom-in;
}
.gcc-gallery__image {
  position: relative;
  display: block;
  width: calc(100% - var(--gcc-event-overlay-space, 0px));
  height: var(--gcc-event-photo-height, 100%);
  object-fit: contain;
}
.gcc-gallery__enlarge {
  position: absolute;
  left: 0.75rem;
  bottom: 0.75rem;
  padding: 0.375rem 0.625rem;
  border-radius: 0.25rem;
  background: rgb(243 240 235 / 94%);
  color: var(--gcc-ink);
  font-size: 0.75rem;
  font-weight: 800;
}
.gcc-gallery__empty {
  display: grid;
  place-content: center;
  gap: 0.75rem;
  width: calc(100% - var(--gcc-event-overlay-space, 0px));
  height: var(--gcc-event-photo-height, 100%);
  padding: 1rem;
  color: #64615e;
  text-align: center;
}
.gcc-gallery__empty .bi {
  color: var(--gcc-purple);
  opacity: 0.5;
  font-size: 2.5rem;
}
.gcc-gallery__empty p {
  margin: 0;
  font-size: 0.9375rem;
}
.gcc-gallery__error {
  position: absolute;
  z-index: 1;
  bottom: 3rem;
  left: 1rem;
  margin: 0.5rem 0 0;
  color: #9b4640;
  font-size: 0.8125rem;
}
.gcc-photo-enter-active,
.gcc-photo-leave-active {
  transition: opacity 350ms ease;
}
.gcc-photo-enter-from,
.gcc-photo-leave-to {
  opacity: 0;
}
.gcc-photo-leave-active {
  pointer-events: none;
}
.gcc-gallery__dialog {
  width: min(75rem, 94vw);
  max-width: 94vw;
  max-height: 94svh;
  margin: auto;
  padding: 1rem;
  border: 0;
  border-radius: 0.5rem;
  background: var(--gcc-background);
  color: var(--gcc-ink);
  font-family: inherit;
}
.gcc-gallery__dialog::backdrop {
  background: rgb(25 23 28 / 85%);
}
.gcc-gallery__dialog-header,
.gcc-gallery__dialog-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
.gcc-gallery__dialog-header {
  margin-bottom: 0.75rem;
}
.gcc-gallery__dialog-header p {
  margin: 0;
  font-size: 1rem;
  font-weight: 800;
}
.gcc-gallery__dialog button {
  flex-shrink: 0;
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid rgb(112 60 165 / 30%);
  border-radius: 0.25rem;
  background: transparent;
  color: var(--gcc-purple);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 800;
}
.gcc-gallery__full-image {
  display: block;
  width: 100%;
  height: min(68svh, 45rem);
  object-fit: contain;
}
.gcc-gallery__dialog-empty {
  display: grid;
  place-items: center;
  height: 40svh;
  text-align: center;
}
.gcc-gallery__dialog-footer {
  margin-top: 0.75rem;
}
button:focus-visible {
  outline: 2px solid var(--gcc-purple);
  outline-offset: -3px;
}
@container (max-width: 800px) {
  .gcc-gallery__enlarge {
    top: calc(var(--gcc-event-photo-height) - 3rem);
    bottom: auto;
  }
  .gcc-gallery__dialog-header {
    align-items: flex-start;
  }
  .gcc-gallery__dialog-header p {
    font-size: 0.875rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .gcc-photo-enter-active,
  .gcc-photo-leave-active {
    transition: none;
  }
}
</style>
