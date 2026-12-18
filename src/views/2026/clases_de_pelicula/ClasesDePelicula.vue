<script setup>
import { useRoute } from 'vue-router'
const route = useRoute()
const base = '/2026/clases-de-pelicula'
const assetBase = import.meta.env.BASE_URL + 'content/2026/clases_de_pelicula/'
const sections = [
  ['Inicio', ''],
  ['Docentes', '/docentes'],
  ['Mediadores', '/mediadores'],
  ['Estudiantes', '/estudiantes'],
  ['Información', '/informacion'],
]
const styles = [
  'styles.css',
  'portada-v2.css',
  'cartografia-v2.css',
  'trayectoria-v2.css',
  'recomendaciones-v2.css',
  'estudiantes-v2.css',
  'informacion-v2.css',
  'integracion.css',
]
</script>
<template>
  <section
    class="clases-pelicula"
    :class="{ 'portada-page': route.path === base || route.path === base + '/' }"
  >
    <component
      :is="'link'"
      v-for="file in styles"
      :key="file"
      rel="stylesheet"
      :href="assetBase + 'css/' + file"
    />
    <header class="site-header">
      <div class="header-container">
        <RouterLink class="brand" :to="base"
          ><span class="brand-mark" aria-hidden="true"></span
          ><span class="brand-name">Clases de Película</span></RouterLink
        >
        <nav class="main-nav" aria-label="Navegación de Clases de Película">
          <RouterLink
            v-for="[label, suffix] in sections"
            :key="label"
            :to="base + suffix"
            class="nav-link"
            :class="{ active: suffix ? route.path.startsWith(base + suffix) : route.path === base }"
            :aria-current="
              (suffix ? route.path.startsWith(base + suffix) : route.path === base)
                ? 'page'
                : undefined
            "
            >{{ label }}</RouterLink
          >
        </nav>
        <img
          v-if="route.path === base"
          :src="assetBase + 'images/logo-bogota.png'"
          class="logo-bogota"
          alt="Bogotá"
        />
      </div>
    </header>
    <div class="feature-page">
      <RouterView v-slot="{ Component }"
        ><component :is="Component" :key="route.path"
      /></RouterView>
    </div>
  </section>
</template>
