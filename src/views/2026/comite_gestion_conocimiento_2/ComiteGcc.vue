<template>
  <div
    class="comite-gcc"
    :class="{ 'comite-gcc--pai': ['pai', 'operacion'].includes(currentSection.id) }"
    aria-label="Presentación del Comité de Gestión del Conocimiento Cultural"
  >
    <nav class="gcc-navigation" aria-label="Secciones de la presentación">
      <ul class="gcc-navigation__list">
        <li v-for="section in sections" :key="section.id">
          <RouterLink
            class="gcc-navigation__link"
            :class="{ 'gcc-navigation__link--active': currentSection.id === section.id }"
            :to="{ path: route.path, query: { ...route.query, seccion: section.id } }"
            :aria-current="currentSection.id === section.id ? 'page' : undefined"
          >
            <span class="gcc-navigation__number" aria-hidden="true">{{ section.number }}</span>
            {{ section.label }}
          </RouterLink>
        </li>
      </ul>
    </nav>

    <component :is="currentSection.component" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import ComiteGcc01Portada from './secciones/ComiteGcc01Portada.vue'
import ComiteGcc02Agenda from './secciones/ComiteGcc02Agenda.vue'
import ComiteGcc03Invitados from './secciones/ComiteGcc03Invitados.vue'
import ComiteGcc04Eventos from './secciones/ComiteGcc04Eventos.vue'
import ComiteGcc05Pai from './secciones/ComiteGcc05Pai.vue'
import ComiteGcc06Operacion from './secciones/ComiteGcc06Operacion.vue'

const route = useRoute()
const sections = [
  { id: 'portada', number: '01', label: 'Portada', component: ComiteGcc01Portada },
  { id: 'agenda', number: '02', label: 'Agenda', component: ComiteGcc02Agenda },
  { id: 'invitados', number: '03', label: 'Quórum', component: ComiteGcc03Invitados },
  { id: 'pai', number: '04', label: 'PAI 2026', component: ComiteGcc05Pai },
  { id: 'operacion', number: '05', label: 'Analítica', component: ComiteGcc06Operacion },
  { id: 'eventos', number: '06', label: 'Eventos', component: ComiteGcc04Eventos },
]
const currentSection = computed(
  () => sections.find((section) => section.id === route.query.seccion) || sections[0],
)
</script>

<style scoped>
.comite-gcc {
  --gcc-background: #f3f0eb;
  --gcc-ink: #434342;
  --gcc-purple: #703ca5;
  --gcc-green: #85d59c;
  --gcc-navigation-height: 3rem;
  --gcc-slide-height: calc(100svh - var(--gcc-navigation-height));
  --gcc-slide-padding-x: clamp(1.25rem, 3.2cqw, 3.5rem);
  --gcc-slide-padding-y: clamp(1rem, 2.7svh, 1.75rem);
  --gcc-section-gap: clamp(1rem, 2.4svh, 1.5rem);
  --gcc-title-size: clamp(2rem, min(3.4cqw, 6svh), 3.75rem);
  --gcc-subtitle-size: clamp(1rem, 1.65cqw, 1.5rem);

  container-type: inline-size;
  min-height: 100svh;
  background: var(--gcc-background);
  color: var(--gcc-ink);
  font-family: 'Nunito Sans', sans-serif;
}

.gcc-navigation {
  position: sticky;
  top: 0;
  z-index: 10;
  height: var(--gcc-navigation-height);
  padding-inline: var(--gcc-slide-padding-x);
  border-bottom: 1px solid rgb(67 67 66 / 10%);
  background: var(--gcc-background);
}

.comite-gcc--pai {
  --gcc-navigation-accent: #276b53;
}

.gcc-navigation__list {
  display: flex;
  align-items: stretch;
  gap: clamp(1.5rem, 3cqw, 3rem);
  height: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-x: auto;
}

.gcc-navigation__list > li {
  flex-shrink: 0;
}

.gcc-navigation__link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  height: 100%;
  border-bottom: 2px solid transparent;
  color: var(--gcc-ink);
  font-size: 0.875rem;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
  transition: color 150ms ease;
}

.gcc-navigation__number {
  opacity: 0.6;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}

.gcc-navigation__link:hover,
.gcc-navigation__link--active {
  color: var(--gcc-navigation-accent, var(--gcc-purple));
}

.gcc-navigation__link--active {
  border-bottom-color: var(--gcc-navigation-accent, var(--gcc-purple));
}

.gcc-navigation__link:focus-visible {
  outline: 2px solid var(--gcc-navigation-accent, var(--gcc-purple));
  outline-offset: -5px;
  border-radius: 3px;
}

@media (max-width: 767.98px) {
  .comite-gcc {
    --gcc-navigation-height: 3.5rem;
    --gcc-slide-padding-x: 7cqw;
    --gcc-slide-padding-y: 1.5rem;
  }

  .gcc-navigation {
    padding-left: max(4.5rem, 7cqw);
    padding-right: 7cqw;
  }

  .gcc-navigation__list {
    gap: 1rem;
  }

  .gcc-navigation__number {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .gcc-navigation__link {
    transition: none;
  }
}
</style>
