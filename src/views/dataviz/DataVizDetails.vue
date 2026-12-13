<template>
  <main class="container dataviz-details">
    <header class="catalog-header">
      <RouterLink to="/dataviz" class="catalog-back screen-only">
        <i class="bi bi-arrow-left" aria-hidden="true"></i>
        Volver a tableros
      </RouterLink>
      <div class="catalog-heading">
        <div>
          <p class="catalog-eyebrow">Observatorio de Culturas · Bogotá</p>
          <h1>Catálogo de tableros</h1>
          <p class="catalog-intro">
            Una vista detallada de las visualizaciones sobre las culturas, prácticas y dinámicas de
            Bogotá. Consulta sus descripciones, periodos y recursos disponibles.
          </p>
        </div>
        <button
          type="button"
          class="catalog-print screen-only"
          :disabled="loading || !filteredDashboards.length"
          @click="printCatalog"
        >
          <i class="bi bi-printer" aria-hidden="true"></i>
          Imprimir / Guardar PDF
        </button>
      </div>
      <p class="catalog-print-help screen-only">
        Se imprimirá el listado visible. Para crear un PDF, elige «Guardar como PDF» en el diálogo
        de impresión.
      </p>
    </header>

    <div v-if="loading" class="catalog-state" role="status">
      <div class="spinner-border" aria-hidden="true"></div>
      <p>Cargando catálogo de tableros…</p>
    </div>

    <div v-else-if="errorMessage" class="catalog-state catalog-error" role="alert">
      <p>{{ errorMessage }}</p>
      <button type="button" class="btn btn-outline-secondary" @click="loadDashboards">
        Reintentar
      </button>
    </div>

    <template v-else>
      <div v-if="dashboards.length" class="catalog-toolbar screen-only">
        <ListSearchInput
          id="dataviz-details-search"
          v-model="searchInput"
          label="Buscar tableros"
          placeholder="Buscar por título, tema, año o palabra clave…"
          aria-label="Buscar en el catálogo detallado de tableros"
          clear-label="Limpiar búsqueda de tableros"
        />
        <div class="catalog-year-filter">
          <label for="dataviz-preparation-year">Año de elaboración</label>
          <select
            id="dataviz-preparation-year"
            v-model="selectedPreparationYear"
            class="form-select"
          >
            <option value="">Todos los años</option>
            <option v-for="year in preparationYears" :key="year" :value="year">
              {{ year }}
            </option>
          </select>
        </div>
        <p class="catalog-counter" aria-live="polite">
          <strong>{{ filteredDashboards.length }}</strong> de {{ dashboards.length }} tableros
        </p>
      </div>

      <div class="catalog-summary">
        <h2>
          Listado detallado <span>({{ filteredDashboards.length }})</span>
        </h2>
        <span class="screen-only">Catálogo interno</span>
      </div>
      <p v-if="selectedPreparationYear" class="catalog-filter-note">
        Año de elaboración: <strong>{{ selectedPreparationYear }}</strong>
      </p>
      <p v-if="searchInput.trim()" class="catalog-filter-note">
        Resultados para: <strong>{{ searchInput.trim() }}</strong>
      </p>

      <div v-if="!dashboards.length" class="catalog-empty" role="status">
        No hay tableros disponibles.
      </div>
      <div v-else-if="!filteredDashboards.length" class="catalog-empty" role="status">
        <p>No se encontraron tableros para los filtros seleccionados.</p>
        <button type="button" class="btn btn-outline-secondary" @click="resetFilters">
          Ver todos los tableros
        </button>
      </div>

      <section v-else class="catalog-list" aria-label="Fichas detalladas de los tableros">
        <article
          v-for="(dashboard, index) in filteredDashboards"
          :key="dashboard.id"
          class="catalog-entry"
          :aria-labelledby="`catalog-title-${index}`"
        >
          <div class="entry-preview">
            <a
              v-if="dashboard.link"
              :href="dashboard.link"
              target="_blank"
              rel="noopener noreferrer"
              class="entry-thumbnail-link"
              :aria-label="`Abrir tablero: ${dashboard.title} (nueva pestaña)`"
            >
              <img
                :src="getThumbnailUrl(dashboard)"
                :alt="`Miniatura de ${dashboard.title}`"
                class="entry-thumbnail"
                width="480"
                height="270"
                @error="useDefaultThumbnail"
              />
            </a>
            <img
              v-else
              :src="getThumbnailUrl(dashboard)"
              :alt="`Miniatura de ${dashboard.title}`"
              class="entry-thumbnail"
              width="480"
              height="270"
              @error="useDefaultThumbnail"
            />
            <p class="entry-reference">
              <span>Ficha {{ String(index + 1).padStart(2, '0') }}</span>
              <span v-if="dashboard.code">{{ dashboard.code }}</span>
            </p>
          </div>

          <div class="entry-content">
            <div v-if="dashboard.theme || dashboard.status" class="entry-labels">
              <span v-if="dashboard.theme" class="entry-theme">{{ dashboard.theme }}</span>
              <span v-if="dashboard.status" class="entry-status">{{ dashboard.status }}</span>
            </div>
            <h3 :id="`catalog-title-${index}`" class="entry-title">
              <a
                v-if="dashboard.link"
                :href="dashboard.link"
                target="_blank"
                rel="noopener noreferrer"
                >{{ dashboard.title }}</a
              >
              <template v-else>{{ dashboard.title }}</template>
            </h3>
            <p class="entry-description" :class="{ 'entry-missing': !dashboard.description }">
              {{ dashboard.description || 'Descripción no disponible.' }}
            </p>

            <dl class="entry-metadata">
              <div v-for="field in getMetadata(dashboard)" :key="field.label">
                <dt>{{ field.label }}</dt>
                <dd>{{ field.value }}</dd>
              </div>
            </dl>

            <p v-if="dashboard.keywords" class="entry-keywords">
              <strong>Palabras clave</strong>
              {{ dashboard.keywords }}
            </p>

            <div v-if="dashboard.links.length" class="entry-links" aria-label="Enlaces del tablero">
              <div v-for="link in dashboard.links" :key="link.url" class="entry-link">
                <a :href="link.url" target="_blank" rel="noopener noreferrer">
                  {{ link.label }}
                  <i class="bi bi-box-arrow-up-right screen-only" aria-hidden="true"></i>
                </a>
                <span class="entry-print-url">{{ link.url }}</span>
              </div>
            </div>
            <p v-else class="entry-missing entry-no-link">Enlace no disponible.</p>
          </div>
        </article>
      </section>

      <footer class="catalog-footer">
        Observatorio de Culturas · Bogotá <span aria-hidden="true">/</span>
        {{ filteredDashboards.length }}
        {{ filteredDashboards.length === 1 ? 'tablero' : 'tableros' }}
      </footer>
    </template>
  </main>
</template>

<script setup>
import { computed, ref } from 'vue'
import ListSearchInput from '../../components/tools/ListSearchInput.vue'
import { getThumbnailUrl, useDataVizCatalog, useDefaultThumbnail } from './useDataVizCatalog'

const {
  dashboards,
  loading,
  errorMessage,
  searchInput,
  filteredDashboards: searchResults,
  loadDashboards,
} = useDataVizCatalog({ includePrivate: true })

const selectedPreparationYear = ref('2026')
const preparationYears = computed(() =>
  [...new Set(['2026', ...dashboards.value.map((dashboard) => dashboard.preparationYear)])]
    .filter(Boolean)
    .sort((a, b) => b.localeCompare(a, 'es', { numeric: true })),
)
const getUpdatedTimestamp = (dashboard) => {
  const timestamp = Date.parse(dashboard.updatedAt)
  return Number.isNaN(timestamp) ? 0 : timestamp
}

const filteredDashboards = computed(() =>
  searchResults.value
    .filter(
      (dashboard) =>
        !selectedPreparationYear.value ||
        dashboard.preparationYear === selectedPreparationYear.value,
    )
    .sort((a, b) => getUpdatedTimestamp(b) - getUpdatedTimestamp(a)),
)

const resetFilters = () => {
  searchInput.value = ''
  selectedPreparationYear.value = ''
}

const dateFormatter = new Intl.DateTimeFormat('es-CO', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const formatDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date)
}

const getMetadata = (dashboard) =>
  [
    { label: 'Periodo de los datos', value: dashboard.period || 'No especificado' },
    { label: 'Año de elaboración', value: dashboard.preparationYear },
    { label: 'Última actualización', value: formatDate(dashboard.updatedAt) },
    { label: 'Estado', value: dashboard.status },
    { label: 'Tipo de tablero', value: dashboard.type },
    { label: 'Plataforma', value: dashboard.platform },
    { label: 'Elaborado por', value: dashboard.author },
    {
      label: 'Tipo de información',
      value: dashboard.sourceType !== dashboard.type ? dashboard.sourceType : '',
    },
    { label: 'Origen de los datos', value: dashboard.dataSource },
  ].filter((field) => field.value)

const printCatalog = () => window.print()
</script>

<style scoped>
.dataviz-details {
  max-width: 1240px;
  min-height: 75vh;
  padding: clamp(2rem, 4vw, 3.5rem) clamp(1.25rem, 3vw, 2.5rem) 3rem;
  color: #3f3f46;
}

.catalog-back {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 2rem;
  color: #716a7b;
  font-size: 0.83rem;
  text-decoration: none;
}

.catalog-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
}

.catalog-eyebrow {
  margin: 0 0 0.65rem;
  color: #654096;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.catalog-heading h1 {
  margin: 0;
  font-size: clamp(1.8rem, 3vw, 2.5rem);
  font-weight: 750;
  letter-spacing: -0.035em;
}

.catalog-intro {
  max-width: 660px;
  margin: 0.85rem 0 0;
  color: #6d717b;
  font-size: 0.94rem;
  line-height: 1.65;
}

.catalog-print {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  border: 1px solid #654096;
  border-radius: 0.65rem;
  background: #654096;
  padding: 0.8rem 1rem;
  color: #fff;
  font-size: 0.82rem;
  font-weight: 600;
}

.catalog-print:hover:enabled {
  background: #4d2d6a;
}

.catalog-print:disabled {
  cursor: default;
  opacity: 0.5;
}

.catalog-print-help {
  margin: 1.5rem 0 0;
  color: #74717a;
  font-size: 0.75rem;
  line-height: 1.6;
}

.catalog-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.5rem;
  margin-top: 1.6rem;
  border-block: 1px solid #e7e3eb;
  padding: 1.25rem 0;
}

.catalog-toolbar :deep(.list-search-input) {
  flex: 1;
  min-width: 230px;
  max-width: 590px;
}

.catalog-year-filter {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 0.35rem;
}

.catalog-year-filter label {
  color: #495057;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.2;
}

.catalog-year-filter .form-select {
  min-height: 2.85rem;
  border-color: #e1dce7;
  border-radius: 0.65rem;
  font-size: 0.9rem;
}

.catalog-toolbar :deep(.list-search-control) {
  border-color: #e1dce7;
  border-radius: 0.65rem;
}

.catalog-counter {
  flex-shrink: 0;
  margin: 0;
  color: #74717a;
  font-size: 0.8rem;
  padding-bottom: 0.8rem;
}

.catalog-counter strong {
  color: #44364f;
}

.catalog-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin: 1.75rem 0 1rem;
}

.catalog-summary h2 {
  margin: 0;
  font-size: 0.9rem;
  font-weight: 700;
}

.catalog-summary h2 span,
.catalog-summary > span {
  color: #74717a;
  font-size: 0.75rem;
  font-weight: 400;
}

.catalog-filter-note {
  color: #6d717b;
  font-size: 0.8rem;
  overflow-wrap: anywhere;
}

.catalog-list {
  display: grid;
  gap: 1.25rem;
}

.catalog-entry {
  display: grid;
  grid-template-columns: minmax(0, 255px) minmax(0, 1fr);
  align-items: start;
  gap: 1.75rem;
  border: 1px solid #e7e3eb;
  border-radius: 0.9rem;
  background: #fff;
  padding: 1.5rem;
}

.entry-thumbnail-link {
  display: block;
}

.entry-thumbnail {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
  border: 1px solid #eeeaf2;
  border-radius: 0.5rem;
  background: #f6f4f8;
  object-fit: cover;
}

.entry-reference {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  margin: 0.7rem 0 0;
  color: #837b8c;
  font-size: 0.65rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.entry-labels {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
  margin-bottom: 0.65rem;
  font-size: 0.65rem;
  font-weight: 600;
}

.entry-theme {
  border-radius: 0.3rem;
  background: #f1edf6;
  padding: 0.25rem 0.5rem;
  color: #654096;
}

.entry-status {
  color: #66636c;
}

.entry-title {
  margin: 0;
  color: #57377d;
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.entry-title a {
  color: inherit;
  text-decoration: none;
}

.entry-title a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.entry-description {
  margin: 0.75rem 0 1rem;
  color: #606570;
  font-size: 0.85rem;
  line-height: 1.7;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.entry-metadata {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.85rem 1.25rem;
  margin: 0;
  border-top: 1px solid #eeeaf2;
  padding-top: 1rem;
}

.entry-metadata dt,
.entry-keywords strong {
  margin-bottom: 0.2rem;
  color: #74717a;
  font-size: 0.65rem;
  font-weight: 600;
}

.entry-metadata dd {
  margin: 0;
  color: #42414a;
  font-size: 0.78rem;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.entry-keywords {
  margin: 1rem 0 0;
  color: #6d717b;
  font-size: 0.75rem;
  line-height: 1.65;
  overflow-wrap: anywhere;
}

.entry-keywords strong {
  display: block;
}

.entry-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem 1.5rem;
  margin-top: 1.1rem;
}

.entry-link a {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  color: #654096;
  font-size: 0.76rem;
  font-weight: 600;
  text-decoration: none;
}

.entry-link a:hover {
  text-decoration: underline;
}

.entry-print-url {
  display: none;
}

.entry-missing {
  color: #837b8c;
  font-style: italic;
}

.entry-no-link {
  margin: 1rem 0 0;
  font-size: 0.75rem;
}

.catalog-state,
.catalog-empty {
  border: 1px dashed #ddd5e4;
  border-radius: 0.9rem;
  padding: 3rem 1.5rem;
  color: #716a7b;
  text-align: center;
}

.catalog-state {
  margin-top: 2rem;
}

.catalog-state .spinner-border {
  margin-bottom: 1rem;
  color: #654096;
}

.catalog-state p:last-child {
  margin: 0;
}

.catalog-error {
  color: #a02d40;
}

.catalog-footer {
  margin-top: 2rem;
  border-top: 1px solid #e7e3eb;
  padding-top: 1rem;
  color: #837b8c;
  font-size: 0.7rem;
}

.catalog-footer span {
  margin-inline: 0.5rem;
}

.dataviz-details a:focus-visible,
.dataviz-details button:focus-visible {
  border-radius: 0.3rem;
  outline: 3px solid #9d81ad;
  outline-offset: 4px;
}

@media (max-width: 991px) {
  .catalog-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 1.25rem;
  }

  .catalog-entry {
    grid-template-columns: minmax(0, 190px) minmax(0, 1fr);
    gap: 1.25rem;
  }

  .entry-metadata {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 575px) {
  .catalog-back {
    margin-left: 2rem;
  }

  .catalog-toolbar {
    align-items: stretch;
    flex-direction: column;
    gap: 0.75rem;
  }

  .catalog-toolbar :deep(.list-search-input) {
    flex: auto;
    min-width: 0;
  }

  .catalog-entry {
    grid-template-columns: minmax(0, 1fr);
    padding: 1.1rem;
  }
}

@page dataviz-catalog {
  size: A4;
  margin: 14mm;
}

@media print {
  :global(body:has(.dataviz-details)),
  :global(body:has(.dataviz-details) .app-layout) {
    background: #fff !important;
  }

  :global(body:has(.dataviz-details) .sidebar-container),
  :global(body:has(.dataviz-details) .sidebar-mobile-trigger),
  :global(body:has(.dataviz-details) .sidebar-backdrop),
  :global(body:has(.dataviz-details) .Vue-Toastification__container) {
    display: none !important;
  }

  :global(body:has(.dataviz-details) .app-layout),
  :global(body:has(.dataviz-details) .main-content),
  :global(body:has(.dataviz-details) .route-page) {
    display: block !important;
    min-height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    transform: none !important;
  }

  .dataviz-details {
    page: dataviz-catalog;
    width: 100%;
    max-width: none;
    min-height: 0;
    padding: 0;
    color: #222;
    font-size: 9pt;
  }

  .screen-only {
    display: none !important;
  }

  .catalog-heading {
    display: block;
  }

  .catalog-heading h1 {
    color: #222;
    font-size: 23pt;
  }

  .catalog-intro {
    max-width: none;
    font-size: 9pt;
  }

  .catalog-summary {
    margin-top: 6mm;
  }

  .catalog-list {
    display: block;
  }

  .catalog-entry {
    display: block;
    break-inside: avoid-page;
    margin-bottom: 5mm;
    border: 0;
    border-top: 1px solid #ccc;
    border-radius: 0;
    padding: 5mm 0 0;
  }

  .entry-preview {
    width: 50%;
    margin: 0 auto 5mm;
    break-after: avoid-page;
  }

  .entry-content {
    margin: 0;
  }

  .entry-thumbnail {
    border-radius: 1mm;
  }

  .entry-title {
    font-size: 12pt;
  }

  .entry-description {
    font-size: 9pt;
    line-height: 1.5;
  }

  .entry-metadata {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 2.5mm;
    padding-top: 3mm;
  }

  .entry-metadata dt,
  .entry-keywords strong {
    font-size: 7pt;
  }

  .entry-metadata dd,
  .entry-keywords,
  .entry-link a {
    font-size: 8pt;
  }

  .entry-theme {
    background: none;
    padding: 0;
  }

  .entry-links {
    display: block;
    margin-top: 3mm;
  }

  .entry-link + .entry-link {
    margin-top: 2mm;
  }

  .entry-print-url {
    display: block;
    color: #444;
    font-size: 7pt;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }

  .entry-content a,
  .entry-description,
  .entry-metadata dd,
  .entry-keywords {
    color: #222;
  }

  .catalog-footer {
    font-size: 7pt;
  }
}
</style>
