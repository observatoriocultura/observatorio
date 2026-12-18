<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const dataUrl =
  import.meta.env.BASE_URL + 'content/2026/comite_gestion_conocimiento_2/data/publicaciones.json'
const data = ref(null)
const loading = ref(true)
const error = ref('')
const failedCovers = ref(new Set())
const books = computed(() =>
  (data.value?.publicaciones ?? []).filter((book) => Number(book.año) === 2026),
)
let controller
let disposed = false
function safeUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.href : ''
  } catch {
    return ''
  }
}
const publicationUrl = (book) => safeUrl(book.url_publicacion) || safeUrl(book.url_archivo)
async function load() {
  controller?.abort()
  const request = new AbortController()
  controller = request
  loading.value = true
  error.value = ''
  try {
    const response = await fetch(dataUrl, { signal: request.signal })
    if (!response.ok) throw new Error('No se pudo leer el archivo')
    const payload = await response.json()
    if (
      !Array.isArray(payload.publicaciones) ||
      payload.publicaciones.some(
        (book) =>
          !book ||
          !Number.isInteger(book.id) ||
          !Number.isInteger(book.año) ||
          ['nombre', 'descripcion', 'url_imagen'].some((key) => typeof book[key] !== 'string'),
      )
    )
      throw new Error('Formato de publicaciones no válido')
    if (disposed) return
    data.value = payload
    failedCovers.value = new Set()
  } catch (loadError) {
    if (!disposed && loadError.name !== 'AbortError')
      error.value = 'No se pudieron cargar las publicaciones.'
  } finally {
    if (!disposed && controller === request) loading.value = false
  }
}
onMounted(load)
onBeforeUnmount(() => {
  disposed = true
  controller?.abort()
})
</script>

<template>
  <section class="gcc-books" aria-labelledby="gcc-books-title">
    <header class="gcc-books__heading">
      <div>
        <p class="gcc-books__eyebrow">Publicaciones y Difusión · Balance editorial 2026</p>
        <h1 id="gcc-books-title">Publicaciones</h1>
      </div>
      <span v-if="!loading && !error" class="gcc-books__balance"
        >{{ books.length }} libros · 2026</span
      >
    </header>

    <p v-if="loading" role="status">Cargando publicaciones…</p>
    <div v-else-if="error" role="alert">
      <p>{{ error }}</p>
      <button class="gcc-books__retry" type="button" @click="load">Volver a intentar</button>
    </div>
    <p v-else-if="!books.length">No hay publicaciones de 2026 registradas.</p>
    <div v-else class="gcc-books__grid">
      <article v-for="book in books" :key="book.id" class="gcc-books__book">
        <div class="gcc-books__cover">
          <img
            v-if="safeUrl(book.url_imagen) && !failedCovers.has(book.id)"
            :src="safeUrl(book.url_imagen)"
            :alt="'Portada de ' + book.nombre"
            decoding="async"
            @error="failedCovers.add(book.id)"
          />
          <span v-else class="gcc-books__missing"
            ><i class="bi bi-book" aria-hidden="true"></i>Portada no disponible</span
          >
        </div>
        <h2>{{ book.nombre }}</h2>
        <p class="gcc-books__description">{{ book.descripcion }}</p>
        <a
          v-if="publicationUrl(book)"
          :href="publicationUrl(book)"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="'Consultar ' + book.nombre + ' (abre en otra pestaña)'"
          class="gcc-books__link"
          >Consultar publicación ↗</a
        >
      </article>
    </div>
    <footer v-if="data && !loading && !error" class="gcc-books__footer">
      <span>Producción editorial del Observatorio · 2026</span>
      <a
        v-if="safeUrl(data.fuente?.url)"
        :href="safeUrl(data.fuente.url)"
        target="_blank"
        rel="noopener noreferrer"
        >Registro de publicaciones ↗</a
      >
    </footer>
  </section>
</template>

<style scoped>
.gcc-books {
  display: flex;
  flex-direction: column;
  gap: clamp(0.85rem, 2svh, 1.5rem);
  min-height: var(--gcc-slide-height, 100svh);
  padding: var(--gcc-slide-padding-y) var(--gcc-slide-padding-x);
}
.gcc-books__heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 0.75rem;
}
.gcc-books__eyebrow {
  margin: 0 0 0.4rem;
  color: var(--gcc-green-dark);
  font-size: 0.75rem;
  font-weight: 900;
}
h1 {
  margin: 0;
  font-size: var(--gcc-title-size);
  line-height: 1.1;
  font-weight: 1000;
  letter-spacing: -0.03em;
}
.gcc-books__balance {
  color: var(--gcc-green-dark);
  font-size: 0.8125rem;
  font-weight: 800;
}
.gcc-books__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(1rem, 2.25cqw, 2rem);
  align-items: stretch;
}
.gcc-books__book {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
}
.gcc-books__cover {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  height: clamp(10rem, 27svh, 15rem);
  padding: 0.5rem;
  margin-bottom: 0.9rem;
  border-bottom: 1px solid rgb(var(--gcc-green-dark-rgb) / 18%);
  background: rgb(255 255 255 / 30%);
  border-radius: 0.5rem 0.5rem 0 0;
}
.gcc-books__cover img {
  position: absolute;
  inset: 0.5rem;
  display: block;
  width: calc(100% - 1rem);
  height: calc(100% - 1rem);
  object-fit: contain;
}
.gcc-books__missing {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  color: #64615e;
  font-size: 0.8125rem;
}
.gcc-books__missing i {
  font-size: 2rem;
  color: var(--gcc-green-dark);
}
h2 {
  margin: 0 0 0.6rem;
  font-size: clamp(1.0625rem, 1.5cqw, 1.375rem);
  line-height: 1.2;
  font-weight: 1000;
  letter-spacing: -0.02em;
  text-wrap: pretty;
}
.gcc-books__description {
  margin: 0 0 0.75rem;
  font-size: 0.875rem;
  line-height: 1.45;
  color: #5a5855;
}
.gcc-books__link {
  margin-top: auto;
  padding-block: 0.4rem;
  color: var(--gcc-green-dark);
  font-size: 0.75rem;
  font-weight: 800;
  text-underline-offset: 3px;
}
.gcc-books__footer {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  padding-top: 0.5rem;
  border-top: 1px solid rgb(67 67 66 / 12%);
  color: #64615e;
  font-size: 0.6875rem;
}
.gcc-books__footer a {
  color: var(--gcc-green-dark);
  font-weight: 800;
  text-underline-offset: 3px;
}
.gcc-books__retry {
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--gcc-green-border);
  border-radius: 0.4rem;
  background: transparent;
  color: var(--gcc-green-dark);
  font: inherit;
  cursor: pointer;
}
.gcc-books :is(a, button):focus-visible {
  outline: 2px solid var(--gcc-green-dark);
  outline-offset: 3px;
}
@container (max-width: 700px) {
  .gcc-books__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.75rem;
  }
  .gcc-books__cover {
    height: 15rem;
  }
  h2 {
    font-size: 1.25rem;
  }
}
</style>
