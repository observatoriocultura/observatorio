<template>
  <section class="gcc-invitados" aria-labelledby="gcc-invitados-titulo">
    <header class="gcc-invitados__heading">
      <div>
        <h1 id="gcc-invitados-titulo" class="gcc-invitados__title">Verificación de Quórum</h1>
        <p class="gcc-invitados__subtitle">Miembros del Comité</p>
      </div>
      <dl
        v-if="!loading && !error && invitados.length"
        class="gcc-invitados__metrics"
        aria-label="Resumen de asistencia"
        aria-live="polite"
        aria-atomic="true"
      >
        <div class="gcc-invitados__metric">
          <dt>Asistentes</dt>
          <dd>
            {{ totalAsistentes }} <span>/ {{ invitados.length }}</span>
          </dd>
        </div>
        <div class="gcc-invitados__metric">
          <dt>Asistencia</dt>
          <dd>{{ porcentajeAsistentes }}<span class="gcc-invitados__percent"> %</span></dd>
        </div>
      </dl>
    </header>

    <p v-if="loading" class="gcc-invitados__status" role="status">Cargando invitados…</p>
    <div v-else-if="error" class="gcc-invitados__status" role="alert">
      <p>{{ error }}</p>
      <button class="gcc-invitados__retry" type="button" @click="loadInvitados">
        Volver a intentar
      </button>
    </div>
    <p v-else-if="!invitados.length" class="gcc-invitados__status" role="status">
      No hay invitados registrados.
    </p>

    <ol
      v-else
      class="gcc-invitados__list"
      :style="{ '--gcc-invitados-rows': Math.ceil(invitados.length / 2) }"
      aria-label="Cargos convocados al comité"
    >
      <li
        v-for="invitado in invitados"
        :key="invitado.invitado_id"
        class="gcc-invitados__item"
        :class="{
          'gcc-invitados__item--present': asistencia[invitado.invitado_id] === true,
          'gcc-invitados__item--absent': asistencia[invitado.invitado_id] === false,
        }"
      >
        <span class="gcc-invitados__number" aria-hidden="true">
          {{ String(invitado.invitado_id).padStart(2, '0') }}
        </span>
        <div class="gcc-invitados__info">
          <h2 class="gcc-invitados__position">
            <span>{{ invitado.cargo }}</span>
            <template v-if="invitado.area">
              <span class="gcc-invitados__separator" aria-hidden="true"> · </span>
              {{ invitado.area }}
            </template>
          </h2>
          <div class="gcc-invitados__details">
            <p class="gcc-invitados__name">{{ invitado.nombre || 'Nombre por confirmar' }}</p>
            <span
              class="gcc-invitados__entity"
              :class="{
                'gcc-invitados__entity--external': invitado.entidad.trim().toUpperCase() !== 'SCRD',
              }"
            >
              {{ invitado.entidad }}
            </span>
          </div>
          <p v-if="invitado.nombre_delegado" class="gcc-invitados__delegate">
            Delegado/a: {{ invitado.nombre_delegado }}
          </p>
        </div>
        <div
          class="gcc-invitados__attendance"
          role="group"
          :aria-label="`Asistencia de ${invitado.cargo} de ${invitado.area || invitado.entidad}`"
        >
          <button
            type="button"
            class="gcc-invitados__attendance-button gcc-invitados__attendance-button--yes"
            :aria-pressed="asistencia[invitado.invitado_id] === true"
            @click="toggleAsistencia(invitado.invitado_id, true)"
          >
            Sí
          </button>
          <button
            type="button"
            class="gcc-invitados__attendance-button gcc-invitados__attendance-button--no"
            :aria-pressed="asistencia[invitado.invitado_id] === false"
            @click="toggleAsistencia(invitado.invitado_id, false)"
          >
            No
          </button>
        </div>
      </li>
    </ol>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const INVITADOS_URL = `${import.meta.env.BASE_URL}content/2026/comite_gestion_conocimiento_2/data/invitados.json`
const ASISTENCIA_KEY = 'comite-gcc-2026-sesion-2-asistencia'

const invitados = ref([])
const asistencia = ref({})
const loading = ref(true)
const error = ref('')
let requestController

const totalAsistentes = computed(
  () =>
    invitados.value.filter((invitado) => asistencia.value[invitado.invitado_id] === true).length,
)
const porcentajeAsistentes = computed(() =>
  invitados.value.length ? Math.round((totalAsistentes.value / invitados.value.length) * 100) : 0,
)

function restoreAsistencia(data) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(ASISTENCIA_KEY) || '{}')
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return

    asistencia.value = Object.fromEntries(
      data
        .filter((invitado) => typeof saved[invitado.invitado_id] === 'boolean')
        .map((invitado) => [invitado.invitado_id, saved[invitado.invitado_id]]),
    )
  } catch {
    asistencia.value = {}
  }
}

function toggleAsistencia(id, presente) {
  if (asistencia.value[id] === presente) {
    delete asistencia.value[id]
  } else {
    asistencia.value[id] = presente
  }

  try {
    sessionStorage.setItem(ASISTENCIA_KEY, JSON.stringify(asistencia.value))
  } catch {
    // La selección sigue funcionando si el navegador no permite guardar la sesión.
  }
}

async function loadInvitados() {
  requestController?.abort()
  const controller = new AbortController()
  requestController = controller
  loading.value = true
  error.value = ''

  try {
    const response = await fetch(INVITADOS_URL, { signal: controller.signal })
    if (!response.ok) throw new Error('No se pudo cargar la lista de invitados.')

    const data = await response.json()
    if (
      !Array.isArray(data) ||
      data.some(
        (item) =>
          !item ||
          !Number.isInteger(item.invitado_id) ||
          item.invitado_id < 1 ||
          typeof item.cargo !== 'string' ||
          !item.cargo.trim() ||
          typeof item.entidad !== 'string' ||
          !item.entidad.trim(),
      ) ||
      new Set(data.map((item) => item.invitado_id)).size !== data.length
    ) {
      throw new Error('La lista de invitados no tiene el formato esperado.')
    }

    invitados.value = data
    restoreAsistencia(data)
  } catch (loadError) {
    if (loadError.name !== 'AbortError') {
      error.value = 'No se pudo cargar la lista de invitados. Intenta nuevamente.'
    }
  } finally {
    if (requestController === controller) loading.value = false
  }
}

onMounted(loadInvitados)
onBeforeUnmount(() => requestController?.abort())
</script>

<style scoped>
.gcc-invitados {
  min-height: var(--gcc-slide-height, 100svh);
  padding: var(--gcc-slide-padding-y) var(--gcc-slide-padding-x);
}

.gcc-invitados__heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1.5rem;
  margin-bottom: var(--gcc-section-gap);
}

.gcc-invitados__metrics {
  display: flex;
  flex-shrink: 0;
  gap: 1.5rem;
  margin: 0;
}

.gcc-invitados__metric {
  padding-left: 1rem;
  border-left: 2px solid var(--gcc-green);
}

.gcc-invitados__metric dt {
  margin-bottom: 0.2rem;
  color: #64615e;
  font-size: 0.75rem;
  font-weight: 700;
}

.gcc-invitados__metric dd {
  margin: 0;
  color: var(--gcc-purple);
  font-size: clamp(1.75rem, 2.75cqw, 2.5rem);
  font-weight: 1000;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}

.gcc-invitados__metric dd span {
  color: #64615e;
  font-size: 0.875rem;
  font-weight: 700;
}

.gcc-invitados__metric dd .gcc-invitados__percent {
  color: var(--gcc-purple);
  font-size: 0.65em;
}

.gcc-invitados__title {
  margin: 0;
  color: var(--gcc-ink);
  font-size: var(--gcc-title-size);
  font-weight: 1000;
  letter-spacing: -0.025em;
  line-height: 1.1;
}

.gcc-invitados__subtitle {
  margin: 0.35em 0 0;
  color: var(--gcc-purple);
  font-size: var(--gcc-subtitle-size);
  font-weight: 900;
  line-height: 1.3;
}

.gcc-invitados__list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: repeat(var(--gcc-invitados-rows), auto);
  grid-auto-flow: column;
  column-gap: clamp(1rem, 1.6cqw, 2rem);
  margin: 0;
  padding: 0;
  list-style: none;
}

.gcc-invitados__item {
  display: grid;
  grid-template-columns: 1.25rem minmax(0, 1fr) auto;
  gap: 0.5rem;
  padding: 0.375rem 0.5rem;
  border-top: 1px solid rgb(67 67 66 / 17%);
  border-radius: 0.25rem;
  transition:
    background-color 160ms ease,
    box-shadow 160ms ease;
}

.gcc-invitados__item--present {
  border-top-color: var(--gcc-green-border);
  background: var(--gcc-green-soft);
  box-shadow: inset 3px 0 var(--gcc-green);
}

.gcc-invitados__item--absent {
  border-top-color: #dfbcb7;
  background: #f5e2df;
  box-shadow: inset 3px 0 #a45148;
}

.gcc-invitados__attendance {
  display: flex;
  align-self: center;
  gap: 0.25rem;
}

.gcc-invitados__attendance-button {
  min-width: 2.125rem;
  min-height: 2rem;
  padding: 0.25rem 0.375rem;
  border: 1px solid rgb(67 67 66 / 24%);
  border-radius: 0.25rem;
  background: transparent;
  color: var(--gcc-ink);
  font: inherit;
  font-size: 0.75rem;
  font-weight: 800;
  line-height: 1;
}

.gcc-invitados__attendance-button:hover {
  background: rgb(67 67 66 / 7%);
}

.gcc-invitados__attendance-button--yes[aria-pressed='true'] {
  border-color: var(--gcc-green-dark);
  background: var(--gcc-green-dark);
  color: #fff;
}

.gcc-invitados__attendance-button--no[aria-pressed='true'] {
  border-color: #9b4640;
  background: #9b4640;
  color: #fff;
}

.gcc-invitados__attendance-button:focus-visible {
  outline: 2px solid var(--gcc-purple);
  outline-offset: 2px;
}

.gcc-invitados__number {
  padding-top: 0.1rem;
  color: var(--gcc-purple);
  font-size: 0.75rem;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
  line-height: 1.4;
}

.gcc-invitados__position {
  margin: 0;
  color: var(--gcc-ink);
  font-size: clamp(1rem, 1.2cqw, 1.125rem);
  font-weight: 900;
  letter-spacing: -0.01em;
  line-height: 1.25;
  text-wrap: pretty;
}

.gcc-invitados__separator {
  color: var(--gcc-purple);
}

.gcc-invitados__details {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.25rem 0.75rem;
  margin-top: 0.2rem;
}

.gcc-invitados__name,
.gcc-invitados__delegate {
  margin: 0;
  color: #64615e;
  font-size: clamp(0.8125rem, 1cqw, 0.9375rem);
  font-weight: 600;
  line-height: 1.4;
}

.gcc-invitados__entity {
  color: #64615e;
  font-size: 0.6875rem;
  font-weight: 800;
  line-height: 1.4;
}

.gcc-invitados__entity--external {
  padding: 0.15rem 0.5rem;
  border: 1px solid rgb(112 60 165 / 22%);
  border-radius: 0.25rem;
  background: rgb(112 60 165 / 8%);
  color: var(--gcc-purple);
}

.gcc-invitados__delegate {
  margin-top: 0.25rem;
}

.gcc-invitados__status {
  margin: 0;
  padding-block: 2rem;
  color: var(--gcc-ink);
}

.gcc-invitados__retry {
  padding: 0.5rem 0.875rem;
  border: 1px solid var(--gcc-purple);
  border-radius: 0.25rem;
  background: transparent;
  color: var(--gcc-purple);
  font: inherit;
  font-weight: 800;
}

.gcc-invitados__retry:hover {
  background: rgb(112 60 165 / 8%);
}

.gcc-invitados__retry:focus-visible {
  outline: 2px solid var(--gcc-purple);
  outline-offset: 3px;
}

@container (max-width: 800px) {
  .gcc-invitados__heading {
    flex-direction: column;
  }

  .gcc-invitados__list {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: none;
    grid-auto-flow: row;
  }

  .gcc-invitados__item {
    padding-block: 0.875rem;
  }

  .gcc-invitados__attendance {
    flex-direction: column;
  }

  .gcc-invitados__attendance-button {
    min-width: 2.75rem;
    min-height: 2.75rem;
  }

  .gcc-invitados__name,
  .gcc-invitados__delegate {
    font-size: 0.8125rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .gcc-invitados__item {
    transition: none;
  }
}
</style>
