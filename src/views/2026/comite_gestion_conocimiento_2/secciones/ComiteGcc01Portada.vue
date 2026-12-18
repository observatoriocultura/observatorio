<template>
  <section class="gcc-portada" aria-labelledby="gcc-portada-titulo">
    <header class="gcc-portada__heading">
      <h1 id="gcc-portada-titulo" class="gcc-portada__title">
        <span>Comité de Gestión del</span>
        <span>Conocimiento Cultural</span>
      </h1>
      <p class="gcc-portada__subtitle">Sector Cultura, Recreación y Deporte</p>
    </header>

    <footer class="gcc-portada__session" aria-label="Información de la sesión">
      <p class="gcc-portada__session-name">Sesión Ordinaria 2<br />2026</p>
      <time class="gcc-portada__date" datetime="2026-12-18">Diciembre 18 de 2026</time>
    </footer>
  </section>
</template>

<style scoped>
.gcc-portada {
  position: relative;
  display: grid;
  align-content: center;
  min-height: var(--gcc-slide-height, 100svh);
  padding: clamp(2rem, 6svh, 5rem) var(--gcc-slide-padding-x);
}

.gcc-portada__heading {
  padding-bottom: 0.25em;
}

.gcc-portada__title {
  margin: 0;
  color: var(--gcc-ink);
  font-size: clamp(2rem, min(5.15cqw, 10svh), 6.5rem);
  font-weight: 1000;
  letter-spacing: -0.025em;
  line-height: 1.14;
}

.gcc-portada__title span {
  display: block;
}

.gcc-portada__subtitle {
  margin: 0.18em 0 0;
  color: var(--gcc-purple);
  font-size: clamp(1.125rem, min(2.95cqw, 5.8svh), 3.75rem);
  font-weight: 1000;
  letter-spacing: -0.012em;
  line-height: 1.2;
}

.gcc-portada__session {
  position: absolute;
  right: var(--gcc-slide-padding-x);
  bottom: clamp(1.5rem, 6svh, 4rem);
  padding-left: 0.65em;
  border-left: 2px solid var(--gcc-green);
  font-size: clamp(0.875rem, 1.55cqw, 1.75rem);
  font-weight: 800;
  line-height: 1.15;
}

.gcc-portada__session-name {
  margin: 0 0 0.9em;
}

.gcc-portada__date {
  display: block;
}

@container (max-width: 600px) {
  .gcc-portada {
    align-content: stretch;
    grid-template-rows: 1fr auto;
    gap: 2rem;
    padding: 2rem var(--gcc-slide-padding-x);
  }

  .gcc-portada__heading {
    align-self: center;
  }

  .gcc-portada__title {
    font-size: clamp(2rem, 7.6cqw, 2.875rem);
    line-height: 1.12;
  }

  .gcc-portada__subtitle {
    margin-top: 0.6em;
    font-size: clamp(1.125rem, 4.5cqw, 1.6875rem);
    line-height: 1.3;
  }

  .gcc-portada__session {
    position: static;
    justify-self: end;
    align-self: end;
    font-size: 1rem;
  }
}

@media (max-height: 540px) and (min-width: 768px) {
  .gcc-portada {
    grid-template-rows: 1fr auto;
    gap: 2rem;
    padding-block: 2rem;
  }

  .gcc-portada__session {
    position: static;
    justify-self: end;
  }
}
</style>
