<script setup>
import { RouterLink, useRoute } from 'vue-router'
import { navigationSections, presentationSections } from '../presentationSections'

const route = useRoute()
const opening = presentationSections.filter((section) => !section.children)
const chapters = navigationSections
  .filter((section) => section.children)
  .map((section) => ({
    ...section,
    label: section.id === 'datos-calle-menu' ? 'Datos a la Calle' : section.label,
    description:
      section.id === 'datos-calle-menu'
        ? 'Metodología, activaciones y alcance de la estrategia.'
        : section.id === 'que-hicimos'
          ? 'Espacios de difusión y publicaciones del Observatorio.'
          : section.description,
  }))
const destination = (id) => ({ path: route.path, query: { ...route.query, seccion: id } })
</script>

<template>
  <section class="gcc-agenda" aria-labelledby="gcc-agenda-titulo">
    <header>
      <h1 id="gcc-agenda-titulo">Agenda</h1>
      <p class="gcc-agenda__subtitle">Lo que hicimos, lo que aprendimos y lo que viene</p>
    </header>
    <nav class="gcc-agenda__opening" aria-label="Apertura de la presentación">
      <span class="gcc-agenda__eyebrow">Apertura</span>
      <template v-for="(section, index) in opening" :key="section.id">
        <span v-if="index" aria-hidden="true">→</span>
        <RouterLink :to="destination(section.id)">{{ section.label }}</RouterLink>
      </template>
    </nav>
    <ol class="gcc-agenda__chapters">
      <li v-for="(chapter, index) in chapters" :key="chapter.id" class="gcc-agenda__chapter">
        <header class="gcc-agenda__chapter-heading">
          <span class="gcc-agenda__number" aria-hidden="true">{{ index + 1 }}</span>
          <h2>{{ chapter.label }}</h2>
        </header>
        <p class="gcc-agenda__description">{{ chapter.description }}</p>
        <ul class="gcc-agenda__destinations">
          <li v-for="item in chapter.children" :key="item.id">
            <span
              v-if="item.pending"
              class="gcc-agenda__destination is-pending"
              aria-disabled="true"
            >
              {{ item.label }}
              <small class="gcc-agenda__pending">Pendiente</small>
            </span>
            <RouterLink v-else class="gcc-agenda__destination" :to="destination(item.id)">
              {{ item.label }}
            </RouterLink>
          </li>
        </ul>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.gcc-agenda {
  display: flex;
  flex-direction: column;
  gap: clamp(0.85rem, 2svh, 1.5rem);
  min-height: var(--gcc-slide-height, 100svh);
  padding: var(--gcc-slide-padding-y) var(--gcc-slide-padding-x);
}
h1 {
  margin: 0;
  font-size: var(--gcc-title-size);
  font-weight: 1000;
  line-height: 1.1;
  letter-spacing: -0.025em;
}
.gcc-agenda__subtitle {
  margin: 0.35rem 0 0;
  color: var(--gcc-green-dark);
  font-size: clamp(1rem, 1.6cqw, 1.5rem);
  font-weight: 800;
}
.gcc-agenda__opening {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.65rem 1rem;
  padding-block: 0.65rem;
  border-block: 1px solid rgb(67 67 66 / 12%);
  font-size: 0.875rem;
}
.gcc-agenda__eyebrow {
  color: #716c65;
  font-size: 0.6875rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.gcc-agenda__opening a {
  color: var(--gcc-ink);
  font-weight: 800;
  text-decoration: none;
}
.gcc-agenda__chapters {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-items: stretch;
  gap: 1rem;
  list-style: none;
  margin: 0;
  padding: 0;
}
.gcc-agenda__chapter {
  min-width: 0;
  min-height: 22rem;
  padding: clamp(1rem, 1.5cqw, 1.5rem);
  border: 1px solid rgb(var(--gcc-green-dark-rgb) / 15%);
  border-radius: 0.75rem;
  background: rgb(255 255 255 / 40%);
}
.gcc-agenda__chapter-heading {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.gcc-agenda__number {
  color: var(--gcc-green-dark);
  font-size: clamp(3rem, 4.5cqw, 4.5rem);
  line-height: 1;
  font-weight: 1000;
}
h2 {
  margin: 0;
  min-height: 2.4em;
  font-size: clamp(1.125rem, 1.65cqw, 1.5rem);
  font-weight: 1000;
  line-height: 1.2;
}
.gcc-agenda__description {
  min-height: 4.2em;
  margin: 0.5rem 0 0.65rem;
  color: #64615e;
  font-size: 0.8125rem;
  line-height: 1.4;
}
.gcc-agenda__destinations {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.gcc-agenda__destinations li {
  width: 100%;
}
.gcc-agenda__destination {
  display: flex;
  width: 100%;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
  min-height: 2rem;
  padding: 0.4rem 0.55rem;
  border: 1px solid rgb(var(--gcc-green-dark-rgb) / 18%);
  border-radius: 0.4rem;
  color: var(--gcc-ink);
  font-size: 0.75rem;
  font-weight: 800;
  text-decoration: none;
  line-height: 1.3;
}
.is-pending {
  color: #716c65;
}
.gcc-agenda__pending {
  flex-shrink: 0;
  padding: 0.2rem 0.4rem;
  border: 1px solid #c8c2b8;
  border-radius: 0.3rem;
  font-size: 0.625rem;
  font-weight: 800;
}
a:hover {
  color: var(--gcc-green-dark);
}
a:focus-visible {
  outline: 2px solid var(--gcc-green-dark);
  outline-offset: 3px;
  border-radius: 0.2rem;
}
@container (max-width: 1000px) {
  .gcc-agenda__chapters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@container (max-width: 600px) {
  .gcc-agenda__chapters {
    grid-template-columns: minmax(0, 1fr);
  }
  .gcc-agenda__chapter {
    min-height: 0;
  }
  h2,
  .gcc-agenda__description {
    min-height: 0;
  }
}
</style>
