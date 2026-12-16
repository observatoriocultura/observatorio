<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import mount from './controllers/Estudiantes.js'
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
      <section id="view-estudiantes" class="app-view active">
        <div class="content-container">
          <div class="page-heading docentes-heading">
            <p class="section-label">Estudiantes</p>

            <h1 id="instrumento-titulo">Recuerdos de la experiencia</h1>

            <p id="instrumento-descripcion">
              Exploración de los aprendizajes, emociones y experiencias que permanecen en la memoria
              de los estudiantes.
            </p>
          </div>

          <nav class="instrumentos-nav" aria-label="Instrumentos de estudiantes">
            <button
              type="button"
              id="btn-recuerdos"
              class="instrumento-btn is-active"
              data-estudiantes-instrumento="recuerdos"
              aria-pressed="true"
            >
              Recuerdos de la experiencia
            </button>

            <button
              type="button"
              id="btn-reflexiones"
              class="instrumento-btn"
              data-estudiantes-instrumento="reflexiones"
              aria-pressed="false"
            >
              Nuevas miradas y reflexiones
            </button>
          </nav>

          <section id="estudiantes-v2" aria-label="Resultados del análisis de estudiantes">
            <p class="rv2-empty">Cargando resultados...</p>
          </section>
        </div>
      </section>
    </main>
  </div>
</template>
