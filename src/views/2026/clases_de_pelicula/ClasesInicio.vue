<script setup>
const assetBase = `${import.meta.env.BASE_URL}content/2026/clases_de_pelicula/`
</script>

<template>
  <div>
    <main class="portada-main">
      <section class="portada-container">
        <div class="portada-texto">
          <p class="portada-etiqueta">Resultados cualitativos</p>

          <h1 class="portada-titulo">
            Clases de<br />
            Película
          </h1>

          <p class="portada-descripcion">
            Una lectura de las experiencias, aprendizajes y transformaciones construidas alrededor
            del cine.
          </p>

          <RouterLink to="/2026/clases-de-pelicula/docentes" class="portada-boton">
            Explorar resultados

            <span aria-hidden="true"> → </span>
          </RouterLink>
        </div>

        <div class="portada-visual">
          <div class="portada-circulo portada-circulo-exterior" aria-hidden="true"></div>

          <div class="portada-circulo portada-circulo-medio" aria-hidden="true"></div>

          <div class="portada-circulo portada-circulo-interior" aria-hidden="true"></div>

          <div class="portada-conceptos">
            <span class="portada-experiencia"> Experiencia </span>

            <span class="portada-aprendizaje"> Aprendizaje </span>

            <span class="portada-transformacion"> Transformación </span>
          </div>
        </div>
      </section>
    </main>
    <footer class="institutional-footer">
      <div class="institutional-footer-container">
        <img
          :src="`${assetBase}images/logo-observatorio.png`"
          class="logo-observatorio"
          alt="Observatorio y Gestión del Conocimiento Cultural"
        />

        <div class="secretaria-logo">
          <span> SECRETARÍA DE </span>

          <strong> CULTURA, RECREACIÓN Y DEPORTE </strong>
        </div>
      </div>
    </footer>
  </div>
</template>
