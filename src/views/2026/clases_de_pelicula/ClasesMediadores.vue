<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import mount from './controllers/Mediadores.js'
const host = ref(null)
let dispose
onMounted(() => {
  dispose = mount(host.value)
})
onBeforeUnmount(() => dispose?.())
</script>

<template>
  <div ref="host">
    <main class="app-main">
      <section class="app-view active">
        <div class="content-container">
          <div class="page-heading docentes-heading">
            <p class="section-label">Mediadores</p>
            <h1>Cartografía del recorrido</h1>
            <p>
              Exploración de las experiencias de mediación desde las dimensiones de la
              investigación.
            </p>
            <nav class="instrumentos-nav">
              <RouterLink
                to="/2026/clases-de-pelicula/mediadores"
                class="instrumento-btn is-active"
                aria-current="page"
              >
                Cartografía del recorrido
              </RouterLink>
              <RouterLink
                to="/2026/clases-de-pelicula/mediadores/trayectoria"
                class="instrumento-btn"
              >
                Mapa de trayectoria
              </RouterLink>
            </nav>
          </div>
          <article id="trayectoria-v2" aria-live="polite"></article>
        </div>
      </section>
    </main>
  </div>
</template>
