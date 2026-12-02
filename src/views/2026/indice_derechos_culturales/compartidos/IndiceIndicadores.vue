<script setup>
import { computed, watch } from 'vue'
import IndiceSelector from './IndiceSelector.vue'
import { crearCatalogoIndicadores, crearConsultaValores } from './indicadores.js'

const props = defineProps({
  subindices: { type: Array, required: true },
  localidades: { type: Array, required: true },
  valores: { type: Array, required: true },
  preguntas: { type: Array, required: true },
  encuestas: { type: Array, required: true },
  configuracion: { type: Object, required: true },
  disposicion: { type: String, default: 'lateral' },
})
const horizontal = computed(() => props.disposicion === 'horizontal')
const subindice = defineModel('subindice', { type: String, default: '' })
const indicador = defineModel('indicador', { type: String, default: '' })
const territorio = defineModel('territorio', { type: Number, default: 97 })

const catalogo = computed(() =>
  crearCatalogoIndicadores(
    props.subindices,
    props.configuracion.codigo,
    props.preguntas,
    props.encuestas,
  ),
)
const consultar = computed(() => crearConsultaValores(props.valores))
const coordenada = computed(() =>
  catalogo.value.subindices.find((item) => item.codigo === subindice.value),
)
const indicadores = computed(() => catalogo.value.indicadores.get(subindice.value) ?? [])
const activo = computed(() => indicadores.value.find((item) => item.codigo === indicador.value))
const variables = computed(() => catalogo.value.variables.get(indicador.value) ?? [])
const preguntasIndicador = computed(() => catalogo.value.preguntas.get(indicador.value) ?? [])
const encuesta = computed(() => catalogo.value.encuestas.get(activo.value?.cod_encuesta))
const territorios = computed(() =>
  props.localidades
    .filter((item) => item.es_localidad === 1 || item.cod_localidad === 97)
    .sort((a, b) => {
      if (a.cod_localidad === 97) return -1
      if (b.cod_localidad === 97) return 1
      return a.nombre.localeCompare(b.nombre, 'es')
    }),
)
const nombreTerritorio = computed(() => {
  const nombre = territorios.value.find((item) => item.cod_localidad === territorio.value)?.nombre
  return territorio.value === 97 ? 'Bogotá · Total ciudad' : nombre
})

watch(
  () => catalogo.value.subindices,
  (opciones) => {
    if (!opciones.some((item) => item.codigo === subindice.value))
      subindice.value = opciones[0]?.codigo ?? ''
  },
  { immediate: true },
)
watch(
  indicadores,
  (opciones) => {
    if (!opciones.some((item) => item.codigo === indicador.value))
      indicador.value = opciones[0]?.codigo ?? ''
  },
  { immediate: true },
)
watch(
  territorios,
  (opciones) => {
    if (!opciones.some((item) => item.cod_localidad === territorio.value))
      territorio.value = opciones[0]?.cod_localidad ?? 97
  },
  { immediate: true },
)

const decimal = new Intl.NumberFormat('es-CO', {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
})
const porcentaje = new Intl.NumberFormat('es-CO', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})
const valor = (codigo) => consultar.value(codigo, territorio.value)
const formatear = (codigo, formato = porcentaje) => {
  const numero = valor(codigo)
  return numero === null ? '—' : formato.format(numero)
}
const ancho = (codigo) => `${Math.min(1, Math.max(0, valor(codigo) ?? 0)) * 100}%`
const numeroVariables = (codigo) => catalogo.value.variables.get(codigo)?.length ?? 0
const preguntaUnica = (grupo) => grupo.variables.length === 1 && !grupo.variables[0].texto_opcion
const textoVariable = (variable, grupo) =>
  variable.texto_opcion || grupo.pregunta || variable.nombre
</script>

<template>
  <div class="detalle-indicadores" :class="{ 'detalle-horizontal': horizontal }">
    <header class="detalle-toolbar">
      <div>
        <h2>Indicadores y variables</h2>
        <p class="idc-note">
          Explora cada {{ configuracion.singular }} y las preguntas que componen sus indicadores.
        </p>
      </div>
      <label class="territorio-control">
        <span>Territorio</span>
        <select v-model.number="territorio" aria-label="Territorio">
          <option v-for="item in territorios" :key="item.cod_localidad" :value="item.cod_localidad">
            {{ item.cod_localidad === 97 ? 'Bogotá · Total ciudad' : item.nombre }}
          </option>
        </select>
      </label>
    </header>

    <IndiceSelector
      v-if="horizontal && coordenada"
      v-model="subindice"
      :subindices="catalogo.subindices"
      :configuracion="configuracion"
      solo-subindices
      horizontal
    />

    <div v-if="coordenada" class="detalle-layout" :class="{ 'idc-layout': !horizontal }">
      <aside class="idc-sidebar">
        <section class="resumen-subindice idc-panel" aria-label="Resumen del subíndice">
          <span class="idc-eyebrow">{{ coordenada.codigo }} · {{ configuracion.singular }}</span>
          <h3 :title="coordenada.nombre">
            {{ horizontal ? coordenada.nombre : coordenada.nombre_corto || coordenada.nombre }}
          </h3>
          <p class="resumen-territorio">{{ nombreTerritorio }}</p>
          <div class="resumen-valor">
            <strong>{{ formatear(coordenada.codigo, decimal) }}</strong>
            <span>Escala 0–1</span>
          </div>
          <div class="detalle-barra resumen-barra" aria-hidden="true">
            <span :style="{ width: ancho(coordenada.codigo) }"></span>
          </div>
          <div class="resumen-conteo">
            <strong>{{ indicadores.length }}</strong>
            {{ indicadores.length === 1 ? 'indicador' : 'indicadores' }}
          </div>
          <details v-if="coordenada.descripcion" class="resumen-descripcion">
            <summary>Sobre esta {{ configuracion.singular }}</summary>
            <p>{{ coordenada.nombre }}</p>
            <p>{{ coordenada.descripcion }}</p>
          </details>
        </section>
        <IndiceSelector
          v-if="!horizontal"
          v-model="subindice"
          :subindices="catalogo.subindices"
          :configuracion="configuracion"
          solo-subindices
        />
      </aside>

      <div class="detalle-contenido">
        <section class="indicadores-panel idc-panel" aria-labelledby="lista-indicadores-titulo">
          <header class="panel-cabecera">
            <div>
              <h3 id="lista-indicadores-titulo">Indicadores</h3>
              <p v-if="!horizontal" class="idc-note">
                {{ coordenada.nombre_corto || coordenada.nombre }} · {{ nombreTerritorio }}
              </p>
            </div>
            <span class="panel-escala">0–100 %</span>
          </header>
          <p class="indicadores-ayuda">Selecciona un indicador para consultar sus variables.</p>
          <div class="indicadores-lista">
            <button
              v-for="item in indicadores"
              :key="item.codigo"
              type="button"
              class="indicador-fila"
              :class="{ seleccionado: indicador === item.codigo }"
              :aria-pressed="indicador === item.codigo"
              aria-controls="detalle-variables"
              @click="indicador = item.codigo"
            >
              <span class="indicador-texto">
                <span class="indicador-meta"
                  ><span>{{ item.codigo }}</span
                  ><span class="indicador-conteo"
                    >{{ numeroVariables(item.codigo) }}
                    {{ numeroVariables(item.codigo) === 1 ? 'variable' : 'variables' }}</span
                  ></span
                >
                <span class="indicador-nombre">{{ item.nombre_corto || item.nombre }}</span>
              </span>
              <span class="detalle-barra" aria-hidden="true"
                ><span :style="{ width: ancho(item.codigo) }"></span
              ></span>
              <span class="indicador-cifra"
                ><span>{{ formatear(item.codigo) }}</span
                ><i
                  class="bi bi-check2"
                  :class="{ invisible: indicador !== item.codigo }"
                  aria-hidden="true"
                ></i
              ></span>
            </button>
          </div>
          <p v-if="!indicadores.length" class="idc-note">
            No hay indicadores registrados para esta {{ configuracion.singular }}.
          </p>
        </section>

        <section
          v-if="activo"
          id="detalle-variables"
          :key="horizontal ? indicador : 'variables'"
          class="variables-panel idc-panel"
          aria-labelledby="variables-titulo"
        >
          <header class="variables-cabecera">
            <span class="idc-eyebrow">{{ activo.codigo }} · Variables del indicador</span>
            <h3 id="variables-titulo">{{ activo.nombre }}</h3>
            <div class="variables-meta">
              <span
                >{{ variables.length }} {{ variables.length === 1 ? 'variable' : 'variables' }} ·
                {{ preguntasIndicador.length }}
                {{ preguntasIndicador.length === 1 ? 'pregunta' : 'preguntas' }}</span
              >
              <span>{{ nombreTerritorio }}</span>
              <span v-if="encuesta">Fuente: {{ encuesta }}</span>
            </div>
          </header>
          <div
            v-for="grupo in preguntasIndicador"
            :key="grupo.clave"
            class="pregunta-grupo"
            :data-pregunta="grupo.numero"
          >
            <div class="pregunta-cabecera">
              <span class="pregunta-numero">{{
                grupo.numero == null ? 'Pregunta' : `Pregunta ${grupo.numero}`
              }}</span>
              <span v-if="grupo.encuesta" class="pregunta-encuesta">{{ grupo.encuesta }}</span>
              <span v-if="grupo.variables.length > 1" class="pregunta-encuesta"
                >{{ grupo.variables.length }} variables</span
              >
            </div>
            <p v-if="!preguntaUnica(grupo) && grupo.pregunta" class="pregunta-enunciado">
              {{ grupo.pregunta }}
            </p>
            <p v-else-if="!preguntaUnica(grupo) && !grupo.pregunta" class="fuente-incompleta">
              Enunciado no disponible en la fuente.
            </p>
            <div
              v-for="variable in grupo.variables"
              :key="variable.codigo"
              class="variable-fila"
              :data-codigo="variable.codigo"
            >
              <div class="variable-texto">
                <span
                  ><span v-if="variable['letra_opción']" class="variable-letra"
                    >{{ variable['letra_opción'] }}.</span
                  >
                  {{ textoVariable(variable, grupo) }}</span
                >
              </div>
              <div class="detalle-barra" aria-hidden="true">
                <span :style="{ width: ancho(variable.codigo) }"></span>
              </div>
              <span class="variable-valor">{{ formatear(variable.codigo) }}</span>
            </div>
          </div>
          <p v-if="!variables.length" class="idc-note detalle-vacio">
            No hay variables registradas para este indicador.
          </p>
        </section>
      </div>
    </div>
    <p v-else class="idc-note">No hay {{ configuracion.plural }} disponibles.</p>
  </div>
</template>

<style scoped>
.detalle-indicadores {
  --detalle-morado: #7956a3;
}
.detalle-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.5rem;
  margin-bottom: 1.25rem;
}
.detalle-toolbar h2 {
  font-size: 1.2rem;
  margin: 0 0 0.25rem;
  font-weight: 600;
}
.detalle-toolbar p {
  margin: 0;
}
.territorio-control {
  display: grid;
  gap: 0.3rem;
  min-width: 220px;
  font-size: 0.7rem;
  color: var(--idc-muted);
}
.territorio-control select {
  width: 100%;
  padding: 0.65rem 2rem 0.65rem 0.75rem;
  border: 1px solid var(--idc-line);
  border-radius: 8px;
  background: #fff;
  color: var(--idc-ink);
  font: inherit;
  font-size: 0.8rem;
}
.detalle-contenido {
  display: grid;
  gap: 1.25rem;
  min-width: 0;
}
.resumen-subindice {
  padding: 1.25rem;
}
.resumen-subindice h3 {
  font-size: 1.05rem;
  line-height: 1.4;
  margin: 0.55rem 0;
  font-weight: 600;
}
.resumen-territorio {
  font-size: 0.75rem;
  color: var(--idc-muted);
  margin: 0 0 1.25rem;
}
.resumen-valor {
  display: flex;
  align-items: baseline;
  gap: 0.65rem;
}
.resumen-valor strong {
  font-size: 2.5rem;
  font-weight: 600;
  letter-spacing: -0.06em;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}
.resumen-valor > span {
  color: var(--idc-muted);
  font-size: 0.7rem;
}
.detalle-barra {
  display: block;
  height: 9px;
  background: #f0eef3;
  border-radius: 10px;
  overflow: hidden;
  min-width: 0;
}
.detalle-barra > span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #ab96c5;
  transition: width 0.2s ease;
}
.resumen-barra {
  margin: 1rem 0 1.25rem;
}
.resumen-barra > span,
.seleccionado .detalle-barra > span,
.variable-fila .detalle-barra > span {
  background: var(--detalle-morado);
}
.resumen-conteo {
  padding-top: 1rem;
  border-top: 1px solid var(--idc-line);
  color: var(--idc-muted);
  font-size: 0.8rem;
}
.resumen-conteo strong {
  color: var(--idc-ink);
}
.resumen-descripcion {
  margin-top: 1rem;
  font-size: 0.75rem;
  color: var(--idc-muted);
}
.resumen-descripcion summary {
  cursor: pointer;
  color: var(--idc-accent);
}
.resumen-descripcion p {
  margin: 0.75rem 0 0;
  line-height: 1.7;
}
.indicadores-panel {
  padding: 1.25rem;
}
.panel-cabecera {
  display: flex;
  justify-content: space-between;
  align-items: start;
  gap: 1rem;
}
h3 {
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.5;
  margin: 0;
}
.panel-cabecera p {
  margin: 0.25rem 0 0;
}
.panel-escala {
  white-space: nowrap;
  font-size: 0.7rem;
  color: var(--idc-muted);
  padding-top: 0.2rem;
}
.indicadores-ayuda {
  margin: 0.8rem 0;
  font-size: 0.75rem;
  color: var(--idc-muted);
}
.indicadores-lista {
  display: grid;
  gap: 3px;
  max-height: 24rem;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  scrollbar-width: thin;
  padding: 4px;
  margin: -4px;
}
.indicador-fila {
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(100px, 1fr) 82px;
  gap: 1rem;
  align-items: center;
  padding: 0.75rem;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 9px;
  color: var(--idc-ink);
  text-align: left;
  font: inherit;
  cursor: pointer;
}
.indicador-fila:hover {
  background: #faf9fc;
}
.indicador-fila.seleccionado {
  background: #f6f1fb;
  border-color: #e1d5ed;
}
.indicador-texto {
  display: grid;
  gap: 0.2rem;
  min-width: 0;
}
.indicador-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.7rem;
  color: var(--idc-muted);
  font-size: 0.65rem;
}
.indicador-meta > :first-child {
  color: var(--idc-accent);
  font-weight: 600;
}
.indicador-conteo {
  display: inline-flex;
  padding: 0.1rem 0.45rem;
  border: 1px solid #e5e0ec;
  border-radius: 4px;
  background: #f0edf5;
  color: var(--idc-accent);
  line-height: 1.4;
  white-space: nowrap;
}
.indicador-nombre {
  font-size: 0.8rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.seleccionado .indicador-nombre {
  font-weight: 600;
}
.indicador-cifra {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.45rem;
  color: var(--idc-accent);
  font-size: 0.8rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.variables-panel {
  overflow: hidden;
}
.variables-cabecera {
  padding: 1.25rem;
  background: #fcfbfd;
  border-bottom: 1px solid var(--idc-line);
}
.variables-cabecera h3 {
  margin: 0.45rem 0 0.6rem;
}
.variables-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem 1rem;
  color: var(--idc-muted);
  font-size: 0.7rem;
}
.pregunta-grupo {
  padding: 1.25rem;
}
.pregunta-grupo + .pregunta-grupo {
  border-top: 1px solid var(--idc-line);
}
.pregunta-cabecera {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
  align-items: baseline;
  margin-bottom: 0.6rem;
}
.pregunta-numero {
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--idc-accent);
}
.pregunta-encuesta {
  font-size: 0.65rem;
  color: var(--idc-muted);
}
.pregunta-enunciado {
  font-size: 0.8rem;
  line-height: 1.7;
  margin: 0 0 0.8rem;
}
.fuente-incompleta {
  font-size: 0.75rem;
  color: var(--idc-muted);
  margin: 0 0 0.8rem;
}
.variable-fila {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(100px, 1fr) 66px;
  gap: 1rem;
  align-items: center;
  padding: 0.7rem 0;
}
.variable-fila + .variable-fila {
  border-top: 1px solid #f3f1f6;
}
.variable-texto {
  font-size: 0.8rem;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
.variable-letra {
  color: var(--idc-muted);
  margin-right: 0.2rem;
}
.variable-valor {
  text-align: right;
  color: var(--idc-accent);
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.detalle-vacio {
  padding: 1.25rem;
}
.detalle-horizontal .detalle-toolbar {
  margin-bottom: 0.75rem;
}
.detalle-horizontal .detalle-layout {
  display: grid;
  gap: 1rem;
  margin-top: 0.75rem;
}
.detalle-horizontal .detalle-contenido {
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  align-items: start;
}
.detalle-horizontal .resumen-subindice {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 175px minmax(130px, 200px) 110px;
  grid-template-areas:
    'codigo valor barra conteo'
    'titulo valor barra conteo'
    'territorio valor barra conteo'
    'descripcion descripcion descripcion descripcion';
  align-items: center;
  gap: 0.2rem 1.5rem;
  padding: 1rem 1.25rem;
}
.detalle-horizontal .resumen-subindice > .idc-eyebrow {
  grid-area: codigo;
}
.detalle-horizontal .resumen-subindice h3 {
  grid-area: titulo;
  margin: 0;
}
.detalle-horizontal .resumen-territorio {
  grid-area: territorio;
  margin: 0;
}
.detalle-horizontal .resumen-valor {
  grid-area: valor;
}
.detalle-horizontal .resumen-valor strong {
  font-size: 2.1rem;
}
.detalle-horizontal .resumen-barra {
  grid-area: barra;
  margin: 0;
}
.detalle-horizontal .resumen-conteo {
  grid-area: conteo;
  border-top: 0;
  border-left: 1px solid var(--idc-line);
  padding: 0.5rem 0 0.5rem 1rem;
}
.detalle-horizontal .resumen-descripcion {
  grid-area: descripcion;
  margin-top: 0.3rem;
}
.detalle-horizontal .indicador-fila {
  grid-template-columns: minmax(0, 1.6fr) minmax(80px, 1fr) 76px;
  gap: 0.75rem;
}
.detalle-horizontal .variables-panel {
  max-height: 40rem;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  scrollbar-width: thin;
}
.detalle-horizontal .variables-cabecera {
  position: sticky;
  top: 0;
  z-index: 1;
}
.detalle-horizontal .variable-fila {
  grid-template-columns: minmax(0, 1fr) 64px;
  gap: 0.4rem 0.75rem;
}
.detalle-horizontal .variable-texto {
  grid-column: 1 / -1;
}
@media (max-width: 1100px) {
  .detalle-horizontal .resumen-subindice {
    grid-template-columns: minmax(0, 1fr) 175px 110px;
    grid-template-areas:
      'codigo valor conteo'
      'titulo valor conteo'
      'territorio barra barra'
      'descripcion descripcion descripcion';
  }
}
@media (max-width: 900px) {
  .detalle-horizontal .detalle-contenido {
    grid-template-columns: minmax(0, 1fr);
  }
  .detalle-horizontal .variables-panel {
    max-height: none;
    overflow: visible;
  }
  .detalle-horizontal .variables-cabecera {
    position: static;
  }
}
@media (max-width: 600px) {
  .detalle-horizontal .resumen-subindice {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-areas:
      'codigo codigo'
      'titulo titulo'
      'territorio territorio'
      'valor conteo'
      'barra barra'
      'descripcion descripcion';
    gap: 0.5rem 1rem;
  }
  .detalle-horizontal .resumen-valor {
    flex-wrap: wrap;
    gap: 0.2rem 0.5rem;
  }
  .detalle-horizontal .indicador-fila {
    grid-template-columns: minmax(0, 1fr) 72px;
    gap: 0.45rem 0.8rem;
  }
}
@media (max-width: 1050px) {
  .indicador-fila,
  .variable-fila {
    gap: 0.65rem;
    grid-template-columns: minmax(0, 1.7fr) minmax(70px, 1fr) 66px;
  }
  .indicador-cifra {
    gap: 0.2rem;
  }
}
@media (max-width: 800px) {
  .detalle-toolbar {
    align-items: start;
  }
  .territorio-control {
    min-width: 190px;
  }
  .detalle-layout > .idc-sidebar {
    display: flex;
    flex-direction: column-reverse;
  }
  .indicadores-lista {
    max-height: none;
    overflow: visible;
  }
}
@media (max-width: 600px) {
  .detalle-toolbar {
    flex-direction: column;
    gap: 0.8rem;
  }
  .territorio-control {
    width: 100%;
    min-width: 0;
  }
  .indicadores-panel,
  .resumen-subindice,
  .variables-cabecera,
  .pregunta-grupo {
    padding: 1rem;
  }
  .indicador-fila,
  .variable-fila {
    grid-template-columns: minmax(0, 1fr) 72px;
    gap: 0.45rem 0.8rem;
  }
  .indicador-texto,
  .variable-texto {
    grid-column: 1 / -1;
  }
  .indicador-fila {
    padding: 0.75rem 0.6rem;
  }
  .indicador-cifra,
  .variable-valor {
    font-size: 0.75rem;
  }
  .detalle-barra {
    height: 8px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .detalle-barra > span {
    transition: none;
  }
}
</style>
