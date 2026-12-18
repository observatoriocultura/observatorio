<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import mount from './controllers/MediadoresTrayectoria.js'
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

            <h1>Mapa de trayectoria</h1>

            <p>
              Exploración de las experiencias, aprendizajes y propuestas colectivas de los
              mediadores.
            </p>

            <nav class="instrumentos-nav">
              <RouterLink to="/2026/clases-de-pelicula/mediadores" class="instrumento-btn">
                Cartografía del recorrido
              </RouterLink>

              <RouterLink
                to="/2026/clases-de-pelicula/mediadores/trayectoria"
                class="instrumento-btn is-active"
                aria-current="page"
              >
                Mapa de trayectoria
              </RouterLink>
            </nav>
          </div>

          <article id="trayectoria-v2" data-actor="mediadores" aria-live="polite"></article>
        </div>
      </section>
    </main>
  </div>
</template>
