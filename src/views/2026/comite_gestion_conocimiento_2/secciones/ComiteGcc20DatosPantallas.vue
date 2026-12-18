<script setup>
import '../styles/datosCalle.css'

const imageRoot =
  import.meta.env.BASE_URL + 'content/2026/comite_gestion_conocimiento_2/images/datos_pantallas/'
const photos = [
  {
    archivo: 'pantallas-1.jpg',
    alt: 'Dato del Observatorio proyectado en una pantalla lateral del escenario ante los asistentes.',
    caption: 'Datos que acompañan la experiencia del festival.',
  },
  {
    archivo: 'pantallas-2.jpg',
    alt: 'Información del Observatorio sobre asistencias proyectada en las pantallas gigantes del escenario.',
    caption: 'Información de la ciudad al alcance de los públicos.',
  },
]
</script>

<template>
  <section class="gcc-calle gcc-screens" aria-labelledby="gcc-screens-title">
    <header class="gcc-calle__heading">
      <div>
        <p class="gcc-calle__eyebrow">Datos a la calle · Divulgación en festivales</p>
        <h1 id="gcc-screens-title">Datos en pantallas gigantes</h1>
        <p class="gcc-screens__subtitle">El conocimiento también hace parte del espectáculo</p>
      </div>
    </header>
    <p class="gcc-screens__description">
      Llevamos datos e información del Observatorio a las pantallas gigantes de los Festivales al
      Parque. Con piezas gráficas compartimos conocimiento sobre la ciudad con los asistentes,
      acercando la investigación a su experiencia cultural.
    </p>
    <div class="gcc-screens__photos">
      <figure v-for="photo in photos" :key="photo.archivo">
        <a
          :href="imageRoot + photo.archivo"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="'Ampliar fotografía: ' + photo.caption + ' (abre en otra pestaña)'"
        >
          <img :src="imageRoot + photo.archivo" :alt="photo.alt" width="810" height="1080" />
        </a>
        <figcaption>{{ photo.caption }}</figcaption>
      </figure>
    </div>
  </section>
</template>

<style scoped>
.gcc-screens {
  justify-content: flex-start;
}
.gcc-screens__subtitle {
  margin: 0.4rem 0 0;
  color: var(--gcc-green-dark);
  font-size: var(--gcc-subtitle-size);
  font-weight: 900;
  line-height: 1.3;
}
.gcc-screens__description {
  max-width: 72rem;
  margin: 0;
  color: #504d4a;
  font-size: 1rem;
  line-height: 1.5;
}
.gcc-screens__photos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
}
.gcc-screens__photos figure {
  min-width: 0;
  margin: 0;
}
.gcc-screens__photos a {
  display: block;
  overflow: hidden;
  border-radius: 0.6rem;
  background: #e9e5de;
}
.gcc-screens__photos img {
  display: block;
  width: 100%;
  height: clamp(20rem, calc(100svh - 18rem), 34rem);
  object-fit: contain;
}
.gcc-screens__photos figcaption {
  margin-top: 0.5rem;
  color: #504d4a;
  font-size: 0.8rem;
  line-height: 1.4;
}
@container (max-width: 650px) {
  .gcc-screens__photos {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
