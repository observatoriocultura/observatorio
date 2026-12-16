<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import mount from './controllers/Docentes.js'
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
      <section id="view-docentes" class="app-view active">
        <div class="content-container">
          <div class="page-heading docentes-heading">
            <p class="section-label">Docentes</p>

            <h1 id="instrumento-titulo">Cartografía del recorrido</h1>

            <p id="instrumento-descripcion">
              Exploración de las experiencias de participación desde las dimensiones de la
              investigación.
            </p>
          </div>

          <nav class="instrumentos-nav" aria-label="Instrumentos de docentes">
            <button
              type="button"
              id="btn-cartografia"
              class="instrumento-btn is-active"
              aria-pressed="true"
            >
              Cartografía del recorrido
            </button>

            <button type="button" id="btn-trayectoria" class="instrumento-btn" aria-pressed="false">
              Mapa de trayectoria
            </button>

            <button type="button" id="btn-aportes" class="instrumento-btn" aria-pressed="false">
              Aportes a la formación
            </button>

            <button
              type="button"
              id="btn-recomendaciones"
              class="instrumento-btn"
              aria-pressed="false"
            >
              Recomendaciones
            </button>
          </nav>

          <div id="instrumento-cartografia">
            <section
              id="panel-recorrido"
              class="exercise-panel story-exercise active"
              data-exercise-panel="recorrido"
            >
              <div class="story-nav-wrapper">
                <p class="story-nav-label">Recorrido de la experiencia</p>

                <div
                  id="recorrido-navigation"
                  class="journey-navigation story-journey-navigation"
                  aria-label="Momentos del recorrido pedagógico"
                ></div>
              </div>

              <div id="cartografia-v2-indicadores" class="cv2-indicadores"></div>

              <article id="story-chapter" class="cv2-panel" aria-live="polite"></article>
            </section>
          </div>

          <div id="instrumento-trayectoria" hidden>
            <section id="trayectoria-v2"></section>
          </div>

          <div id="instrumento-aportes" hidden>
            <section id="aportes-v2" aria-live="polite"></section>
          </div>

          <div id="instrumento-recomendaciones" hidden>
            <section id="recomendaciones-v2" aria-live="polite"></section>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>
