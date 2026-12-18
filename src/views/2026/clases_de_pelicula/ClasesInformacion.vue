<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import mount from './controllers/Informacion.js'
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
      <section id="view-informacion" class="app-view active">
        <div class="content-container">
          <div class="page-heading docentes-heading">
            <p class="section-label">INFORMACIÓN</p>

            <h1>Marco de análisis cualitativo</h1>
          </div>

          <section class="info-contexto">
            <p>
              Los resultados de docentes y mediadores se construyeron a partir de un encuentro
              presencial realizado el 2 de septiembre de 2026, orientado a conocer sus experiencias,
              percepciones y aprendizajes en torno a su participación en el proyecto Clases de
              Película.
            </p>

            <p>
              En el caso de los estudiantes, se analizaron 612 respuestas de encuestas al finalizar
              las sesiones y 48 respuestas obtenidas por correo electrónico, cuyos resultados se
              presentan de manera diferenciada y complementaria.
            </p>

            <p>
              Las siguientes dimensiones y subdimensiones orientan el análisis cualitativo de las
              experiencias, aprendizajes y transformaciones reconocidas por los participantes.
            </p>
          </section>

          <nav class="iv2-nav" aria-label="Categorías de análisis">
            <button
              type="button"
              class="iv2-btn is-active"
              data-informacion-vista="dimensiones"
              aria-pressed="true"
              aria-controls="informacion-v2"
            >
              Dimensiones
            </button>

            <button
              type="button"
              class="iv2-btn"
              data-informacion-vista="subdimensiones"
              aria-pressed="false"
              aria-controls="informacion-v2"
            >
              Subdimensiones
            </button>
          </nav>

          <section
            id="informacion-v2"
            aria-label="Definiciones de las categorías de análisis"
            aria-live="polite"
          >
            <p class="iv2-mensaje">Cargando información...</p>
          </section>
        </div>
      </section>
    </main>
  </div>
</template>
