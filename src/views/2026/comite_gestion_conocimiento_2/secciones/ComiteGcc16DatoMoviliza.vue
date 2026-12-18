<script setup>
import { RouterLink, useRoute } from 'vue-router'
import '../styles/datosCalle.css'

const route = useRoute()
const videoPreview = 'https://drive.google.com/file/d/1KOsbc_msM--4wQU0ysq6egbNuLyDxdfO/preview'
const videoLink = 'https://drive.google.com/file/d/1KOsbc_msM--4wQU0ysq6egbNuLyDxdfO/view'
</script>

<template>
  <section class="gcc-calle gcc-testimony" aria-labelledby="gcc-testimony-title">
    <header class="gcc-calle__heading">
      <div>
        <p class="gcc-calle__eyebrow">Datos a la calle · Testimonio en Rock al Parque</p>
        <h1 id="gcc-testimony-title">Dato que moviliza</h1>
      </div>
      <span class="gcc-calle__page" aria-label="Diapositiva 5 de 5 de Datos a la Calle"
        >05 / 05</span
      >
    </header>
    <p class="gcc-testimony__intro">
      Un asistente a Rock al Parque cuenta cómo un dato, presentado en las pantallas gigantes del
      festival, lo llevó a realizar una acción.
    </p>
    <div class="gcc-testimony__video">
      <iframe
        :src="videoPreview"
        title="Testimonio: un dato que moviliza en Rock al Parque"
        allow="autoplay; fullscreen; picture-in-picture"
        allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"
      ></iframe>
    </div>
    <footer class="gcc-calle__footer">
      <RouterLink
        :to="{ path: route.path, query: { ...route.query, seccion: 'datos-calle-cifras' } }"
        >← Cifras 2026</RouterLink
      >
      <a :href="videoLink" target="_blank" rel="noopener noreferrer"
        >Abrir video en Google Drive ↗</a
      >
    </footer>
  </section>
</template>

<style scoped>
.gcc-testimony {
  justify-content: flex-start;
}
.gcc-testimony__intro {
  margin: 0;
  max-width: 60rem;
  color: #504d4a;
  font-size: 1rem;
  line-height: 1.5;
}
.gcc-testimony__video {
  width: min(100%, calc((100svh - 17rem) * 16 / 9));
  aspect-ratio: 16 / 9;
  align-self: center;
  position: relative;
  overflow: hidden;
  border: 1px solid rgb(67 67 66 / 15%);
  border-radius: 0.6rem;
  background: #191b19;
}
.gcc-testimony__video iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}
.gcc-testimony__video:focus-within {
  outline: 2px solid var(--gcc-green-dark);
  outline-offset: 3px;
}
.gcc-testimony .gcc-calle__footer {
  margin-top: auto;
}
@container (max-width: 750px) {
  .gcc-testimony__video {
    width: 100%;
  }
}
</style>
