<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()
/*
ACTUALIZAR LOS HALLAZGOS CUANDO SE COMPLETEN LOS REPORTES:
1. Leer de nuevo Google Sheets, hoja "impacto_pai":
   https://docs.google.com/spreadsheets/d/1qMu_Qq88fB_Wf_3xZdrxA0z_a4CwQP3EjdUmAzoh1bM/edit?gid=1981862949
   Usar B (linea_investigacion), D (investigacion) y E
   (parrafo_lo_mas_novedoso_que_sabemos_ahora_que_antes_no). Saltar las filas
   con E vacía y conservar los valores de línea e investigación de la fuente.
2. Consolidar los párrafos de una misma investigación y línea en un hallazgo
   ejecutivo: título breve, idea principal y dos o tres viñetas cortas.
   Conservar las cifras, periodos, población y alcance del reporte.
   No generar hallazgos para investigaciones sin información. Para Sector
   Cultura, sincronizar los cinco hallazgos de F (html_mostrar), preparados
   desde E, conservando párrafos y viñetas como texto plano en el JSON.
3. Reemplazar "hallazgos" en:
   public/content/2026/comite_gestion_conocimiento_2/data/hallazgos_pai.json
   Cada registro contiene exactamente:
   linea_investigacion, investigacion, titulo_hallazgo, texto_hallazgo,
   lista (array de textos, sin HTML). Actualizar fecha_consulta.
4. Comprobar que todas las investigaciones reportadas estén representadas.
   La vista permite elegir la línea y muestra juntos sus hallazgos; no requiere
   cambios al añadir Sector Cultura. Verificar legibilidad en laptop 1366×768.
La presentación lee únicamente el JSON local, sin consultar Google Sheets.
*/
const dataUrl =
  import.meta.env.BASE_URL + 'content/2026/comite_gestion_conocimiento_2/data/hallazgos_pai.json'
const lines = ['Sector Cultura', 'Cultura Ciudadana']
const findings = ref([])
const loading = ref(true)
const error = ref('')
const activeLine = ref('Cultura Ciudadana')
let controller
let disposed = false

const groups = computed(() =>
  lines.map((name) => ({
    name,
    items: findings.value.filter((item) => item.linea_investigacion === name),
  })),
)
const activeGroup = computed(() => groups.value.find((group) => group.name === activeLine.value))
function navigateLines(event) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  const index = lines.indexOf(activeLine.value)
  const next =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? lines.length - 1
        : (index + (event.key === 'ArrowRight' ? 1 : -1) + lines.length) % lines.length
  activeLine.value = lines[next]
  event.currentTarget.querySelectorAll('[role="tab"]')[next]?.focus()
}
async function load() {
  controller?.abort()
  const request = new AbortController()
  controller = request
  loading.value = true
  error.value = ''
  try {
    const response = await fetch(dataUrl, { signal: request.signal })
    if (!response.ok) throw new Error('No se pudo cargar el archivo')
    const data = await response.json()
    if (
      data.anio !== 2026 ||
      !Array.isArray(data.hallazgos) ||
      data.hallazgos.some(
        (item) =>
          !item ||
          !lines.includes(item.linea_investigacion) ||
          ['investigacion', 'titulo_hallazgo', 'texto_hallazgo'].some(
            (key) => typeof item[key] !== 'string' || !item[key].trim(),
          ) ||
          !Array.isArray(item.lista) ||
          item.lista.some((detail) => typeof detail !== 'string' || !detail.trim()),
      ) ||
      new Set(data.hallazgos.map((item) => item.linea_investigacion + ':' + item.investigacion))
        .size !== data.hallazgos.length
    )
      throw new Error('Formato de hallazgos no válido')
    if (!disposed) {
      findings.value = data.hallazgos
      activeLine.value = groups.value.find((group) => group.items.length)?.name ?? lines[0]
    }
  } catch (loadError) {
    if (!disposed && loadError.name !== 'AbortError')
      error.value = 'No se pudieron cargar los hallazgos del PAI.'
  } finally {
    if (!disposed && controller === request) loading.value = false
  }
}
onMounted(load)
onBeforeUnmount(() => {
  disposed = true
  controller?.abort()
})
</script>

<template>
  <section class="gcc-findings" aria-labelledby="gcc-findings-title">
    <header class="gcc-findings__heading">
      <div>
        <p class="gcc-findings__eyebrow">Lo más novedoso</p>
        <h1 id="gcc-findings-title">Lo que ahora sabemos</h1>
      </div>
      <span class="gcc-findings__subtitle">Los hallazgos más significativos</span>
    </header>

    <p v-if="loading" role="status">Cargando hallazgos…</p>
    <div v-else-if="error" role="alert">
      <p>{{ error }}</p>
      <button class="gcc-findings__button" type="button" @click="load">Volver a intentar</button>
    </div>
    <template v-else>
      <div
        class="gcc-findings__menu"
        role="tablist"
        aria-label="Líneas de investigación"
        @keydown="navigateLines"
      >
        <button
          v-for="(group, index) in groups"
          :id="'gcc-findings-tab-' + index"
          :key="group.name"
          class="gcc-findings__tab"
          :class="{ 'is-citizen': group.name === 'Cultura Ciudadana' }"
          type="button"
          role="tab"
          :aria-selected="activeLine === group.name"
          :tabindex="activeLine === group.name ? 0 : -1"
          aria-controls="gcc-findings-panel"
          @click="activeLine = group.name"
        >
          <span class="gcc-findings__dot" aria-hidden="true"></span>{{ group.name }}
        </button>
      </div>
      <section
        id="gcc-findings-panel"
        class="gcc-findings__line"
        :class="{ 'is-citizen': activeLine === 'Cultura Ciudadana' }"
        role="tabpanel"
        tabindex="0"
        :aria-labelledby="'gcc-findings-tab-' + lines.indexOf(activeLine)"
      >
        <h2 class="visually-hidden">{{ activeLine }}</h2>
        <p v-if="!activeGroup.items.length" class="gcc-findings__empty">
          {{ activeLine }} · Pendiente de reportes.
        </p>
        <div v-else class="gcc-findings__cards">
          <article
            v-for="item in activeGroup.items"
            :key="item.investigacion"
            class="gcc-findings__card"
          >
            <p class="gcc-findings__research">{{ item.investigacion }}</p>
            <h3>{{ item.titulo_hallazgo }}</h3>
            <p class="gcc-findings__text">{{ item.texto_hallazgo }}</p>
            <ul v-if="item.lista.length" class="gcc-findings__details">
              <li v-for="(detail, detailIndex) in item.lista" :key="detailIndex">{{ detail }}</li>
            </ul>
          </article>
        </div>
      </section>
    </template>

    <footer class="gcc-findings__footer">
      <RouterLink :to="{ path: route.path, query: { ...route.query, seccion: 'pai' } }"
        >Explorar investigaciones →</RouterLink
      >
    </footer>
  </section>
</template>

<style scoped>
.gcc-findings {
  display: flex;
  flex-direction: column;
  gap: clamp(0.75rem, 1.8svh, 1.25rem);
  min-height: var(--gcc-slide-height);
  padding: var(--gcc-slide-padding-y) var(--gcc-slide-padding-x);
}
.gcc-findings__heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.gcc-findings__eyebrow {
  margin: 0 0 0.4rem;
  font-size: 0.75rem;
  color: var(--gcc-ink);
  font-weight: 900;
}
h1 {
  margin: 0;
  font-size: var(--gcc-title-size);
  line-height: 1.1;
  font-weight: 1000;
  letter-spacing: -0.03em;
}
.gcc-findings__subtitle {
  font-size: 0.8125rem;
  color: #64615e;
}
.gcc-findings__menu {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  width: 100%;
  border: 1px solid rgb(67 67 66 / 15%);
  border-radius: 0.4rem;
  overflow: hidden;
}
.gcc-findings__line,
.gcc-findings__tab {
  --finding-line: #703ca5;
  min-width: 0;
}
.gcc-findings__line.is-citizen,
.gcc-findings__tab.is-citizen {
  --finding-line: #f3b300;
}
.gcc-findings__tab {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  min-height: 2.75rem;
  padding: 0.65rem 0.75rem;
  border: 0;
  border-bottom: 3px solid transparent;
  background: transparent;
  color: #64615e;
  font: inherit;
  font-size: 1rem;
  line-height: 1.2;
  font-weight: 900;
  cursor: pointer;
}
.gcc-findings__tab + .gcc-findings__tab {
  border-left: 1px solid rgb(67 67 66 / 15%);
}
.gcc-findings__tab[aria-selected='true'] {
  background: rgb(255 255 255 / 65%);
  color: var(--gcc-ink);
  border-bottom-color: var(--finding-line);
}
.gcc-findings__empty {
  margin: 0;
  padding: 1rem;
  font-size: 0.75rem;
  color: #64615e;
}
.gcc-findings__dot {
  flex-shrink: 0;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: var(--finding-line);
}
.gcc-findings__cards {
  display: grid;
  gap: 0.85rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.gcc-findings__card {
  min-width: 0;
  min-height: clamp(13rem, 28svh, 16rem);
  padding: 1rem 1.125rem;
  border: 1px solid rgb(var(--gcc-green-dark-rgb) / 15%);
  border-radius: 0.45rem;
  background: rgb(255 255 255 / 45%);
}
.gcc-findings__research {
  display: inline-block;
  max-width: 100%;
  margin: 0 0 0.5rem;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  background: var(--finding-line);
  font-size: 0.875rem;
  line-height: 1.3;
  color: #fff;
  text-shadow: 0 1px 2px rgb(0 0 0 / 45%);
  font-weight: 900;
}
h3 {
  margin: 0 0 0.6rem;
  font-size: clamp(1.25rem, 1.75cqw, 1.5rem);
  line-height: 1.2;
  font-weight: 1000;
  letter-spacing: -0.015em;
  text-wrap: pretty;
}
.gcc-findings__text {
  margin: 0 0 0.75rem;
  color: #504d4a;
  font-size: 1rem;
  line-height: 1.5;
}
.gcc-findings__details {
  display: grid;
  gap: 0.25rem;
  padding-left: 1rem;
  margin: 0;
  color: #64615e;
  font-size: 0.75rem;
  line-height: 1.35;
}
.gcc-findings__details li::marker {
  color: var(--gcc-green-dark);
}
.gcc-findings__button {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--gcc-green-border);
  border-radius: 0.4rem;
  background: transparent;
  color: var(--gcc-green-dark);
  font: inherit;
  font-weight: 800;
  cursor: pointer;
}
.gcc-findings :is(button, a, [role='tabpanel']):focus-visible {
  outline: 2px solid var(--gcc-green-dark);
  outline-offset: 3px;
}
.gcc-findings__footer {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin-top: auto;
  padding-top: 0.5rem;
  border-top: 1px solid rgb(67 67 66 / 12%);
  color: #64615e;
  font-size: 0.6875rem;
}
.gcc-findings__footer a {
  color: var(--gcc-green-dark);
  font-weight: 800;
  text-underline-offset: 3px;
}
@container (max-width: 750px) {
  .gcc-findings__cards {
    grid-template-columns: minmax(0, 1fr);
  }
  .gcc-findings__card {
    min-height: 0;
  }
}
</style>
