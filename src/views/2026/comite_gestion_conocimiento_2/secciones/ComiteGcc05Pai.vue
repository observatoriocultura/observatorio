<template>
  <section
    class="gcc-pai"
    :class="{ 'gcc-pai--directions': groupMode === 'direccion' && !selectedGroup }"
    aria-labelledby="gcc-pai-title"
  >
    <header class="gcc-pai__heading">
      <p class="gcc-pai__eyebrow">PAI 2026 · Explorador de Investigaciones</p>
      <h1 id="gcc-pai-title">Logros, mediciones y balance del PAI</h1>
    </header>

    <p v-if="loading" class="gcc-pai__status" role="status">Cargando investigaciones…</p>
    <div v-else-if="error" class="gcc-pai__status" role="alert">
      <p>{{ error }}</p>
      <button type="button" class="gcc-pai__button" @click="loadPai">Volver a intentar</button>
    </div>
    <p v-else-if="!studies.length" class="gcc-pai__status">No hay investigaciones registradas.</p>

    <template v-else>
      <dl class="gcc-pai__metrics" aria-label="Balance general del PAI">
        <div>
          <dd>{{ studies.length }}</dd>
          <dt>investigaciones</dt>
        </div>
        <div>
          <dd>{{ entityCount }}</dd>
          <dt>entidades solicitantes</dt>
        </div>
        <div>
          <dd>{{ pddCount }}</dd>
          <dt>
            mediciones PDD
            <span>· {{ studies.length - pddCount }} fuera de la meta PDD</span>
          </dt>
        </div>
        <div>
          <dd>{{ finalizedCount }} <small>finalizadas</small></dd>
          <dt>{{ deliveredCount }} entregadas · {{ ongoingCount }} en ejecución</dt>
        </div>
      </dl>

      <div class="gcc-pai__toolbar">
        <div class="gcc-pai__modes" role="group" aria-label="Agrupar solicitantes">
          <button
            type="button"
            :aria-pressed="groupMode === 'entidad'"
            @click="groupMode = 'entidad'"
          >
            Por entidad
          </button>
          <button
            type="button"
            :aria-pressed="groupMode === 'direccion'"
            @click="groupMode = 'direccion'"
          >
            Por dirección
          </button>
        </div>
        <div class="gcc-pai__legend" role="group" aria-label="Filtrar por línea de investigación">
          <button type="button" :aria-pressed="lineFilter === 'all'" @click="lineFilter = 'all'">
            Todas <strong>{{ studies.length }}</strong>
          </button>
          <button
            v-for="line in lines"
            :key="line.name"
            type="button"
            :aria-pressed="lineFilter === line.name"
            @click="lineFilter = line.name"
          >
            <span class="gcc-pai__dot" :style="{ background: line.color }" aria-hidden="true"></span
            >{{ line.name }} <strong>{{ line.count }}</strong>
          </button>
        </div>
      </div>

      <div class="gcc-pai__workspace">
        <div class="gcc-pai__chart-area">
          <div class="gcc-pai__breadcrumb">
            <button v-if="selectedGroup" type="button" @click="resetSelection">
              ← {{ groupMode === 'entidad' ? 'Todas las entidades' : 'Todas las direcciones' }}
            </button>
            <strong v-if="selectedGroup"
              >{{ selectedGroup.label
              }}<span v-if="groupMode === 'direccion'"> · {{ selectedGroup.entidad }}</span></strong
            >
            <span v-else
              >{{ groups.length }}
              {{
                groupMode === 'entidad'
                  ? 'entidades articuladoras'
                  : 'direcciones y dependencias solicitantes'
              }}</span
            >
            <span class="gcc-pai__scope"
              >{{ selectedGroup ? visibleStudies.length : filteredStudies.length }}
              {{
                researchWord(selectedGroup ? visibleStudies.length : filteredStudies.length)
              }}</span
            >
          </div>
          <div
            class="gcc-pai__chart"
            :style="
              selectedGroup
                ? {
                    '--gcc-study-min-height':
                      Math.max(304, Math.ceil(visibleStudies.length / 2) * 48 + 48) + 'px',
                    '--gcc-study-mobile-height': visibleStudies.length * 62 + 110 + 'px',
                  }
                : undefined
            "
          >
            <ComiteGccBurbujas
              :nodes="graphNodes"
              :center="
                selectedGroup
                  ? { label: selectedGroup.shortLabel, count: visibleStudies.length }
                  : null
              "
              :selected-id="selectedStudy ? 'study:' + selectedStudy.investigacion_id : null"
              :label="
                selectedGroup
                  ? 'Investigaciones de ' + selectedGroup.label
                  : 'Investigaciones por ' + groupMode
              "
              @select="selectNode"
            />
          </div>
          <p class="gcc-pai__hint">
            {{
              selectedGroup
                ? 'Cada círculo es una investigación. Selecciónala para ver el detalle. ✓ Finalizada.'
                : 'El tamaño representa la cantidad. Los aros muestran las líneas de investigación. Selecciona una burbuja.'
            }}
          </p>
        </div>

        <aside class="gcc-pai__panel" aria-label="Detalle del PAI">
          <template v-if="selectedStudy">
            <button type="button" class="gcc-pai__back" @click="selectedStudyId = null">
              ← Investigaciones de {{ selectedGroup.label }}
            </button>
            <span
              class="gcc-pai__line-tag"
              :style="lineTextStyle(selectedStudy.linea_investigacion)"
              >{{ selectedStudy.linea_investigacion }}</span
            >
            <h2>{{ selectedStudy.nombre }}</h2>
            <p class="gcc-pai__requester">
              {{ selectedStudy.entidad }} ·
              {{ selectedStudy.direccion || 'Dirección por confirmar' }}
            </p>
            <div class="gcc-pai__study-status">
              <strong>{{ statusLabel(selectedStudy.estado) }}</strong
              ><span>{{ Math.round(selectedStudy.avance * 100) }} % de avance</span>
            </div>
            <p class="gcc-pai__description">
              {{ selectedStudy.descripcion || 'Descripción por completar.' }}
            </p>
            <dl class="gcc-pai__facts">
              <div>
                <dt>Categoría</dt>
                <dd>{{ selectedStudy.categoria }}</dd>
              </div>
              <div>
                <dt>Medición PDD</dt>
                <dd>{{ selectedStudy.medicion_pdd ? 'Sí' : 'No' }}</dd>
              </div>
              <div>
                <dt>Productos registrados</dt>
                <dd>{{ selectedStudy.cantidad_productos }}</dd>
              </div>
            </dl>
            <p v-if="selectedStudy.estado === '4 Entregada'" class="gcc-pai__note">
              {{ deliveredDefinition }}
            </p>
            <a
              v-if="safeUrl(selectedStudy.url_ficha)"
              :href="safeUrl(selectedStudy.url_ficha)"
              target="_blank"
              rel="noopener noreferrer"
              class="gcc-pai__source"
              >Ver ficha completa ↗</a
            >
          </template>

          <template v-else-if="selectedGroup">
            <p class="gcc-pai__panel-eyebrow">{{ selectedGroup.entidad }}</p>
            <h2>{{ selectedGroup.label }}</h2>
            <p class="gcc-pai__panel-intro">
              <strong>{{ visibleStudies.length }}</strong>
              {{ researchWord(visibleStudies.length) }} en esta selección
            </p>
            <div
              v-if="groupMode === 'entidad' && departments.length > 1"
              class="gcc-pai__department"
            >
              <label for="gcc-pai-department">Dirección solicitante</label>
              <select id="gcc-pai-department" v-model="selectedDepartment">
                <option value="all">Todas las direcciones</option>
                <option
                  v-for="department in departments"
                  :key="department.name"
                  :value="department.name"
                >
                  {{ department.name }} ({{ department.count }})
                </option>
              </select>
            </div>
            <div class="gcc-pai__line-summary">
              <span v-for="line in selectionLines" :key="line.name"
                ><i class="gcc-pai__dot" :style="{ background: line.color }" aria-hidden="true"></i
                >{{ line.count }} {{ line.name }}</span
              >
            </div>
            <ol class="gcc-pai__research-list">
              <li v-for="study in visibleStudies" :key="study.investigacion_id">
                <button type="button" @click="selectedStudyId = study.investigacion_id">
                  <span
                    class="gcc-pai__research-id"
                    :style="lineTextStyle(study.linea_investigacion)"
                    >{{ study.investigacion_id }}</span
                  ><span>{{ study.nombre }}</span>
                </button>
              </li>
            </ol>
          </template>

          <template v-else>
            <p class="gcc-pai__panel-eyebrow">Articulación del conocimiento</p>
            <h2>Un PAI, múltiples solicitantes</h2>
            <p class="gcc-pai__panel-intro">
              Explora quiénes solicitan las investigaciones y las líneas que las conectan.
            </p>
            <ul class="gcc-pai__group-list">
              <li v-for="group in groups" :key="group.id">
                <button type="button" @click="selectNode(group.id)">
                  <span
                    >{{ group.label
                    }}<small v-if="groupMode === 'direccion'">{{ group.entidad }}</small></span
                  ><strong>{{ group.studies.length }}</strong>
                </button>
              </li>
            </ul>
          </template>
        </aside>
      </div>
      <p class="gcc-pai__footer">
        Los indicadores superiores muestran el total del PAI. Las líneas filtran la exploración.
        <a :href="sourceUrl" target="_blank" rel="noopener noreferrer">Ver seguimiento ↗</a>
        <RouterLink :to="{ path: route.path, query: { ...route.query, seccion: 'conclusiones' } }"
          >Explorar conclusiones →</RouterLink
        >
        <RouterLink :to="{ path: route.path, query: { ...route.query, seccion: 'dataviz' } }"
          >Productos de visualización de datos →</RouterLink
        >
      </p>
      <p class="visually-hidden" role="status">
        {{
          selectedStudy
            ? selectedStudy.nombre
            : selectedGroup
              ? selectedGroup.label +
                ': ' +
                visibleStudies.length +
                ' ' +
                researchWord(visibleStudies.length)
              : groups.length +
                ' grupos y ' +
                filteredStudies.length +
                ' ' +
                researchWord(filteredStudies.length)
        }}
      </p>
    </template>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import ComiteGccBurbujas from '../components/ComiteGccBurbujas.vue'

const route = useRoute()
const PAI_URL =
  import.meta.env.BASE_URL + 'content/2026/comite_gestion_conocimiento_2/data/pai.json'
const COLORS = { 'Sector Cultura': '#703ca5', 'Cultura Ciudadana': '#F3B300', Mixta: '#a36b24' }
const payload = ref(null)
const loading = ref(true)
const error = ref('')
const groupMode = ref('entidad')
const lineFilter = ref('all')
const selectedGroupId = ref(null)
const selectedStudyId = ref(null)
const selectedDepartment = ref('all')
let requestController

const studies = computed(() => payload.value?.investigaciones || [])
const entityCount = computed(() => new Set(studies.value.map((study) => study.entidad)).size)
const pddCount = computed(() => studies.value.filter((study) => study.medicion_pdd).length)
const finalizedCount = computed(
  () => studies.value.filter((study) => study.estado === '5 Finalizada').length,
)
const deliveredCount = computed(
  () => studies.value.filter((study) => study.estado === '4 Entregada').length,
)
const ongoingCount = computed(
  () => studies.value.filter((study) => study.estado === '2 En ejecución').length,
)
const sourceUrl = computed(() => safeUrl(payload.value?.fuente?.investigaciones))
const deliveredDefinition = computed(
  () =>
    payload.value?.catalogo.estados.find((status) => status.valor === '4 Entregada')?.descripcion ||
    '',
)
const lineColor = (name) => COLORS[name] || '#64615e'
const lineTextStyle = (name) =>
  name === 'Cultura Ciudadana'
    ? {
        color: 'var(--gcc-ink)',
        background: COLORS[name],
        padding: '0.1rem 0.25rem',
        borderRadius: '0.2rem',
      }
    : { color: lineColor(name) }
const researchWord = (count) => (count === 1 ? 'investigación' : 'investigaciones')
const statusLabel = (value) => value.replace(/^\d+\s+/, '')
const summarizeLines = (rows) =>
  (payload.value?.catalogo.lineas_investigacion || [])
    .map((name) => ({
      name,
      color: lineColor(name),
      count: rows.filter((study) => study.linea_investigacion === name).length,
    }))
    .filter((line) => line.count)
const lines = computed(() => summarizeLines(studies.value))
const filteredStudies = computed(() =>
  studies.value.filter(
    (study) => lineFilter.value === 'all' || study.linea_investigacion === lineFilter.value,
  ),
)
const groups = computed(() => {
  const map = new Map()
  for (const study of filteredStudies.value) {
    const direction = study.direccion || 'Dirección por confirmar'
    const id =
      groupMode.value === 'entidad' ? study.entidad : JSON.stringify([study.entidad, direction])
    if (!map.has(id))
      map.set(id, {
        id,
        label: groupMode.value === 'entidad' ? study.entidad : direction,
        shortLabel:
          groupMode.value === 'entidad'
            ? study.entidad.replace('Canal Capital', 'Canal')
            : direction.split(' ').slice(0, 2).join(' '),
        entidad: study.entidad,
        studies: [],
      })
    map.get(id).studies.push(study)
  }
  return [...map.values()].sort(
    (a, b) =>
      b.studies.length - a.studies.length ||
      a.label.localeCompare(b.label, 'es') ||
      a.entidad.localeCompare(b.entidad, 'es'),
  )
})
const selectedGroup = computed(() =>
  groups.value.find((group) => group.id === selectedGroupId.value),
)
const departments = computed(() => {
  const counts = new Map()
  for (const study of selectedGroup.value?.studies || [])
    counts.set(study.direccion, (counts.get(study.direccion) || 0) + 1)
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'es'))
})
const visibleStudies = computed(() =>
  (selectedGroup.value?.studies || [])
    .filter(
      (study) => selectedDepartment.value === 'all' || study.direccion === selectedDepartment.value,
    )
    .sort((a, b) => a.investigacion_id - b.investigacion_id),
)
const selectedStudy = computed(() =>
  visibleStudies.value.find((study) => study.investigacion_id === selectedStudyId.value),
)
const selectionLines = computed(() => summarizeLines(visibleStudies.value))
const graphNodes = computed(() =>
  selectedGroup.value
    ? visibleStudies.value.map((study) => ({
        id: 'study:' + study.investigacion_id,
        label: String(study.investigacion_id),
        name: (study.nombre_clave || study.nombre).replace(/^\d+\s+/, ''),
        color: lineColor(study.linea_investigacion),
        textColor: study.linea_investigacion === 'Cultura Ciudadana' ? '#434342' : '#fff',
        finished: study.estado === '5 Finalizada',
        accessibleLabel:
          'Investigación ' +
          study.investigacion_id +
          ': ' +
          study.nombre +
          '. ' +
          study.linea_investigacion +
          '. ' +
          statusLabel(study.estado),
      }))
    : groups.value.map((group) => ({
        id: group.id,
        label: group.label,
        sublabel: groupMode.value === 'direccion' ? group.entidad : '',
        count: group.studies.length,
        segments: summarizeLines(group.studies).map((line) => ({
          key: line.name,
          color: line.color,
          value: line.count,
        })),
        accessibleLabel:
          group.label +
          (groupMode.value === 'direccion' ? ' de ' + group.entidad : '') +
          ': ' +
          group.studies.length +
          ' ' +
          researchWord(group.studies.length),
      })),
)

function resetSelection() {
  selectedGroupId.value = null
  selectedStudyId.value = null
  selectedDepartment.value = 'all'
}
function selectNode(id) {
  if (selectedGroup.value) selectedStudyId.value = Number(String(id).replace('study:', ''))
  else {
    selectedGroupId.value = id
    selectedStudyId.value = null
    selectedDepartment.value = 'all'
  }
}
watch([groupMode, lineFilter], resetSelection)
watch(selectedDepartment, () => {
  selectedStudyId.value = null
})

function safeUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.href : ''
  } catch {
    return ''
  }
}

function validatePai(data) {
  if (
    !data ||
    !Array.isArray(data.investigaciones) ||
    !Array.isArray(data.catalogo?.lineas_investigacion) ||
    !Array.isArray(data.catalogo?.estados)
  )
    throw new Error('Formato de PAI no válido')
  const ids = new Set()
  for (const study of data.investigaciones) {
    if (
      !study ||
      !Number.isInteger(study.investigacion_id) ||
      study.investigacion_id < 1 ||
      ids.has(study.investigacion_id) ||
      [
        'nombre',
        'descripcion',
        'entidad',
        'direccion',
        'linea_investigacion',
        'estado',
        'categoria',
        'url_ficha',
      ].some((field) => typeof study[field] !== 'string') ||
      !study.nombre.trim() ||
      !study.entidad.trim() ||
      !data.catalogo.lineas_investigacion.includes(study.linea_investigacion) ||
      !data.catalogo.estados.some((status) => status.valor === study.estado) ||
      typeof study.medicion_pdd !== 'boolean' ||
      !Number.isFinite(study.avance) ||
      study.avance < 0 ||
      study.avance > 1 ||
      !Number.isInteger(study.cantidad_productos) ||
      study.cantidad_productos < 0
    )
      throw new Error('Investigación no válida')
    ids.add(study.investigacion_id)
  }
}

async function loadPai() {
  requestController?.abort()
  const controller = new AbortController()
  requestController = controller
  loading.value = true
  error.value = ''
  try {
    const response = await fetch(PAI_URL, { signal: controller.signal })
    if (!response.ok) throw new Error('No se pudo cargar el PAI')
    const data = await response.json()
    validatePai(data)
    resetSelection()
    payload.value = data
  } catch (loadError) {
    if (loadError.name !== 'AbortError')
      error.value = 'No se pudo cargar el seguimiento del PAI. Intenta nuevamente.'
  } finally {
    if (requestController === controller) loading.value = false
  }
}
onMounted(loadPai)
onBeforeUnmount(() => requestController?.abort())
</script>

<style scoped>
.gcc-pai {
  --gcc-pai-accent: var(--gcc-green-dark);
  --gcc-pai-chart-height: clamp(19rem, calc(100svh - 22rem), 31rem);
  min-height: var(--gcc-slide-height, 100svh);
  padding: var(--gcc-slide-padding-y) var(--gcc-slide-padding-x);
}
.gcc-pai__heading {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.5rem;
}
.gcc-pai__heading > .gcc-pai__eyebrow {
  grid-column: 2;
  grid-row: 1;
  margin: 0;
}
.gcc-pai__heading > h1 {
  grid-column: 1;
  grid-row: 1;
}
.gcc-pai--directions {
  --gcc-pai-chart-height: clamp(22rem, calc(100svh - 22rem), 31rem);
}
.gcc-pai__eyebrow,
.gcc-pai__panel-eyebrow {
  margin: 0 0 0.25rem;
  color: var(--gcc-pai-accent, var(--gcc-ink));
  font-size: 0.75rem;
  font-weight: 900;
}
h1 {
  margin: 0;
  font-size: clamp(1.75rem, min(3.1cqw, 5svh), 3rem);
  font-weight: 1000;
  letter-spacing: -0.025em;
  line-height: 1.12;
}
.gcc-pai__metrics {
  display: grid;
  grid-template-columns: 1fr 1.2fr 1.8fr 1.8fr;
  gap: 1rem;
  margin: 0 0 0.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid rgb(67 67 66 / 15%);
}
.gcc-pai__metrics > div {
  padding-left: 0.75rem;
  border-left: 2px solid var(--gcc-green);
}
.gcc-pai__metrics dd {
  margin: 0;
  color: var(--gcc-pai-accent, var(--gcc-ink));
  font-size: 2rem;
  font-weight: 1000;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.gcc-pai__metrics small {
  font-size: 0.875rem;
  font-weight: 800;
}
.gcc-pai__metrics dt {
  margin-top: 0.25rem;
  color: #64615e;
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1.4;
}
.gcc-pai__metrics dt span {
  display: block;
  font-size: 0.6875rem;
}
.gcc-pai__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  margin-bottom: 0.375rem;
}
.gcc-pai__modes,
.gcc-pai__legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}
.gcc-pai__modes {
  padding: 0.2rem;
  border: 1px solid rgb(67 67 66 / 15%);
  border-radius: 0.375rem;
}
.gcc-pai__modes button,
.gcc-pai__legend button {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 2.125rem;
  padding: 0.375rem 0.625rem;
  border: 1px solid transparent;
  border-radius: 0.25rem;
  background: transparent;
  color: var(--gcc-ink);
  font: inherit;
  font-size: 0.75rem;
  font-weight: 800;
}
.gcc-pai__modes button[aria-pressed='true'] {
  background: var(--gcc-pai-accent, var(--gcc-ink));
  color: white;
}
.gcc-pai__legend button[aria-pressed='true'] {
  border-color: rgb(var(--gcc-green-dark-rgb) / 30%);
  background: rgb(var(--gcc-green-rgb) / 7%);
}
.gcc-pai__dot {
  display: inline-block;
  flex-shrink: 0;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
}
.gcc-pai__workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(19rem, 34%);
  gap: clamp(1.25rem, 2.5cqw, 2.5rem);
  align-items: start;
}
.gcc-pai__chart-area {
  min-width: 0;
}
.gcc-pai__breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.5rem;
  min-height: 1.75rem;
  font-size: 0.75rem;
}
.gcc-pai__breadcrumb button {
  padding: 0;
  border: 0;
  background: none;
  color: var(--gcc-pai-accent, var(--gcc-ink));
  font: inherit;
  font-weight: 800;
}
.gcc-pai__scope {
  margin-left: auto;
  color: #64615e;
}
.gcc-pai__chart {
  height: var(--gcc-pai-chart-height);
  min-height: var(--gcc-study-min-height, 0px);
}
.gcc-pai__hint {
  margin: 0.25rem 0 0;
  color: #64615e;
  font-size: 0.6875rem;
  line-height: 1.4;
}
.gcc-pai__panel {
  max-height: calc(var(--gcc-pai-chart-height) + 1.75rem);
  min-width: 0;
  padding: 0.625rem 0.875rem;
  overflow-y: auto;
  overscroll-behavior: contain;
  border-left: 2px solid var(--gcc-green);
  scrollbar-width: thin;
  scrollbar-color: var(--gcc-green-border) transparent;
}
.gcc-pai__panel h2 {
  margin: 0 0 0.625rem;
  font-size: 1.25rem;
  font-weight: 1000;
  line-height: 1.2;
  text-wrap: pretty;
}
.gcc-pai__panel-intro {
  margin: 0 0 0.875rem;
  color: #64615e;
  font-size: 0.875rem;
  line-height: 1.4;
}
.gcc-pai__panel-intro > strong {
  color: var(--gcc-pai-accent, var(--gcc-ink));
  font-size: 1.25rem;
}
.gcc-pai__group-list,
.gcc-pai__research-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.gcc-pai__group-list button,
.gcc-pai__research-list button {
  display: flex;
  align-items: baseline;
  gap: 0.625rem;
  justify-content: space-between;
  width: 100%;
  min-height: 2.5rem;
  padding: 0.5rem 0;
  border: 0;
  border-top: 1px solid rgb(67 67 66 / 12%);
  background: transparent;
  color: var(--gcc-ink);
  text-align: left;
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 800;
  line-height: 1.35;
}
.gcc-pai__group-list button:hover,
.gcc-pai__research-list button:hover {
  color: var(--gcc-pai-accent, var(--gcc-ink));
}
.gcc-pai__group-list strong {
  color: var(--gcc-pai-accent, var(--gcc-ink));
  font-size: 1rem;
}
.gcc-pai__group-list small {
  display: block;
  color: #64615e;
  font-size: 0.6875rem;
  font-weight: 600;
}
.gcc-pai__research-list button {
  justify-content: flex-start;
}
.gcc-pai__research-id {
  flex-shrink: 0;
  font-size: 0.6875rem;
  font-weight: 900;
}
.gcc-pai__line-summary {
  display: grid;
  gap: 0.3rem;
  margin-bottom: 0.875rem;
  font-size: 0.75rem;
  color: #64615e;
}
.gcc-pai__line-summary span {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}
.gcc-pai__department {
  margin-block: 0.875rem;
}
.gcc-pai__department label {
  display: block;
  margin-bottom: 0.375rem;
  color: #64615e;
  font-size: 0.75rem;
  font-weight: 800;
}
.gcc-pai__department select {
  width: 100%;
  min-height: 2.5rem;
  padding: 0.5rem;
  border: 1px solid rgb(67 67 66 / 20%);
  border-radius: 0.25rem;
  background: var(--gcc-background);
  color: var(--gcc-ink);
  font: inherit;
  font-size: 0.8125rem;
}
.gcc-pai__back {
  margin-bottom: 0.875rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--gcc-pai-accent, var(--gcc-ink));
  text-align: left;
  font: inherit;
  font-size: 0.75rem;
  font-weight: 800;
}
.gcc-pai__line-tag {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.75rem;
  font-weight: 900;
}
.gcc-pai__requester {
  margin: 0 0 0.875rem;
  color: #64615e;
  font-size: 0.75rem;
  line-height: 1.4;
}
.gcc-pai__study-status {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem 0.75rem;
  margin-bottom: 0.875rem;
  padding-block: 0.625rem;
  border-block: 1px solid rgb(67 67 66 / 12%);
  font-size: 0.75rem;
}
.gcc-pai__study-status span {
  color: #64615e;
}
.gcc-pai__description {
  margin: 0 0 0.875rem;
  font-size: 0.875rem;
  line-height: 1.5;
  white-space: pre-line;
}
.gcc-pai__facts {
  margin: 0 0 0.875rem;
}
.gcc-pai__facts > div {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: 0.375rem;
  font-size: 0.75rem;
}
.gcc-pai__facts dt {
  color: #64615e;
  font-weight: 600;
}
.gcc-pai__facts dd {
  margin: 0;
  font-weight: 800;
}
.gcc-pai__note {
  font-size: 0.75rem;
  color: #64615e;
}
.gcc-pai__source,
.gcc-pai__footer a {
  color: var(--gcc-pai-accent, var(--gcc-ink));
  font-size: 0.75rem;
  font-weight: 800;
  text-underline-offset: 0.2em;
}
.gcc-pai__footer a + a {
  margin-left: 0.75rem;
}
.gcc-pai__footer {
  margin: 0.375rem 0 0;
  color: #64615e;
  font-size: 0.6875rem;
  line-height: 1.4;
}
.gcc-pai__button {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--gcc-pai-accent, var(--gcc-ink));
  border-radius: 0.25rem;
  background: transparent;
  color: var(--gcc-pai-accent, var(--gcc-ink));
  font: inherit;
  font-size: 0.875rem;
}
.gcc-pai__status {
  padding-block: 2rem;
}
button:focus-visible,
select:focus-visible,
a:focus-visible {
  outline: 2px solid var(--gcc-pai-accent, var(--gcc-ink));
  outline-offset: 2px;
}
@container (max-width: 600px) {
  .gcc-pai__chart {
    min-height: var(--gcc-study-mobile-height, var(--gcc-study-min-height, 0px));
  }
}
@container (max-width: 800px) {
  .gcc-pai.gcc-pai--directions {
    --gcc-pai-chart-height: 36rem;
  }
  .gcc-pai__heading {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }
  .gcc-pai {
    --gcc-pai-chart-height: 30rem;
  }
  .gcc-pai__metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: 1rem;
  }
  .gcc-pai__workspace {
    grid-template-columns: minmax(0, 1fr);
  }
  .gcc-pai__panel {
    max-height: none;
    overflow: visible;
  }
  .gcc-pai__modes button,
  .gcc-pai__legend button,
  .gcc-pai__group-list button,
  .gcc-pai__research-list button {
    min-height: 2.75rem;
  }
  .gcc-pai__department select {
    min-height: 2.75rem;
  }
}
</style>
