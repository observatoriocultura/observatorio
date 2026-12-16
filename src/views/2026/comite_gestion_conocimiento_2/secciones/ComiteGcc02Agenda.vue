<template>
  <section class="gcc-agenda" aria-labelledby="gcc-agenda-titulo">
    <header class="gcc-agenda__heading">
      <h1 id="gcc-agenda-titulo" class="gcc-agenda__title">Agenda</h1>
      <p class="gcc-agenda__subtitle">Comprender, conversar y decidir</p>
    </header>

    <ol class="gcc-agenda__chapters">
      <li v-for="(chapter, index) in chapters" :key="chapter.title" class="gcc-agenda__chapter">
        <span class="gcc-agenda__number" aria-hidden="true">
          {{ String(index + 1).padStart(2, '0') }}
        </span>
        <h2 class="gcc-agenda__chapter-title">
          <RouterLink
            v-if="chapter.section"
            :to="{ path: route.path, query: { ...route.query, seccion: chapter.section } }"
            >{{ chapter.title }}</RouterLink
          >
          <template v-else>{{ chapter.title }}</template>
        </h2>
        <p class="gcc-agenda__description">{{ chapter.description }}</p>
      </li>
    </ol>
  </section>
</template>

<script setup>
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()
const chapters = [
  {
    title: 'Qué aportó el conocimiento en 2026',
    section: 'pai',
    description: 'Logros, mediciones y balance del PAI.',
  },
  {
    title: 'Cómo afinamos el modelo de captura y divulgación',
    section: 'operacion',
    description: 'Capacidades y aprendizajes en el ciclo de trabajo.',
  },
  {
    title: 'Publicaciones que prolongan la conversación',
    description: 'Distintos lenguajes y públicos para compartir lo aprendido.',
  },
  {
    title: 'La ciudad como interlocutora',
    section: 'eventos',
    description: 'Datos a la calle, eventos y encuentros con la ciudadanía.',
  },
  {
    title: 'El alcance del año y lo que aprendimos',
    description: 'Circulación, públicos y uso de los resultados.',
  },
  {
    title: 'Qué preguntas debemos priorizar en 2027',
    description: 'Criterios compartidos para orientar el próximo PAI.',
  },
]
</script>

<style scoped>
.gcc-agenda {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: var(--gcc-slide-height, 100svh);
  padding: var(--gcc-slide-padding-y) var(--gcc-slide-padding-x);
}

.gcc-agenda__heading {
  margin-bottom: var(--gcc-section-gap);
}

.gcc-agenda__title {
  margin: 0;
  color: var(--gcc-ink);
  font-size: var(--gcc-title-size);
  font-weight: 1000;
  letter-spacing: -0.025em;
  line-height: 1.1;
}

.gcc-agenda__subtitle {
  margin: 0.3em 0 0;
  color: var(--gcc-purple);
  font-size: var(--gcc-subtitle-size);
  font-weight: 900;
  line-height: 1.3;
}

.gcc-agenda__chapters {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(1.25rem, 3svh, 2rem) clamp(1.5rem, 2.5cqw, 3rem);
  margin: 0;
  padding: 0;
  list-style: none;
}

.gcc-agenda__chapter {
  padding-top: 0.75rem;
  border-top: 1px solid rgb(67 67 66 / 20%);
}

.gcc-agenda__number {
  display: block;
  margin-bottom: 0.5rem;
  color: var(--gcc-purple);
  font-size: clamp(1rem, 1.45cqw, 1.5rem);
  font-weight: 1000;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.gcc-agenda__chapter-title {
  margin: 0;
  color: var(--gcc-ink);
  font-size: clamp(1.125rem, 1.75cqw, 1.875rem);
  font-weight: 900;
  letter-spacing: -0.015em;
  line-height: 1.2;
  text-wrap: pretty;
}

.gcc-agenda__description {
  margin: 0.5rem 0 0;
  color: #64615e;
  font-size: clamp(0.875rem, 1.15cqw, 1.125rem);
  font-weight: 600;
  line-height: 1.45;
}

.gcc-agenda__chapter-title a {
  color: inherit;
  text-decoration: none;
}
.gcc-agenda__chapter-title a:hover {
  color: var(--gcc-purple);
}
.gcc-agenda__chapter-title a:focus-visible {
  outline: 2px solid var(--gcc-purple);
  outline-offset: 4px;
}

@container (max-width: 900px) {
  .gcc-agenda__chapters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container (max-width: 600px) {
  .gcc-agenda {
    justify-content: flex-start;
  }

  .gcc-agenda__chapters {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.75rem;
  }

  .gcc-agenda__chapter-title {
    font-size: 1.375rem;
  }

  .gcc-agenda__description {
    font-size: 1rem;
  }
}
</style>
