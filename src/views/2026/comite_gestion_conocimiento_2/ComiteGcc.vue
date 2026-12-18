<template>
  <div
    ref="presentation"
    class="comite-gcc"
    tabindex="-1"
    :class="{
      'comite-gcc--pai': [
        'pai',
        'conclusiones',
        'dataviz',
        'operacion',
        'datos-calle',
        'datos-calle-cifras',
      ].includes(currentSection.id),
    }"
    aria-label="Presentación del Comité de Gestión del Conocimiento Cultural"
  >
    <ComiteGccNavegacion :current-id="currentSection.id" />

    <component :is="currentSection.component" />
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ComiteGccNavegacion from './components/ComiteGccNavegacion.vue'
import { slideSections } from './presentationSections'
import ComiteGcc01Portada from './secciones/ComiteGcc01Portada.vue'
import ComiteGcc02Agenda from './secciones/ComiteGcc02Agenda.vue'
import ComiteGcc03Invitados from './secciones/ComiteGcc03Invitados.vue'
import ComiteGcc04Eventos from './secciones/ComiteGcc04Eventos.vue'
import ComiteGcc05Pai from './secciones/ComiteGcc05Pai.vue'
import ComiteGcc06Operacion from './secciones/ComiteGcc06Operacion.vue'
import ComiteGcc07DatosCalle from './secciones/ComiteGcc07DatosCalle.vue'
import ComiteGcc08DatosCalleCifras from './secciones/ComiteGcc08DatosCalleCifras.vue'
import ComiteGcc09Dataviz from './secciones/ComiteGcc09Dataviz.vue'
import ComiteGcc10ConclusionesPai from './secciones/ComiteGcc10ConclusionesPai.vue'
import ComiteGcc11DatosCalleMetodologia from './secciones/ComiteGcc11DatosCalleMetodologia.vue'
import ComiteGcc12DatosCalleActivaciones from './secciones/ComiteGcc12DatosCalleActivaciones.vue'
import ComiteGcc13Publicaciones from './secciones/ComiteGcc13Publicaciones.vue'
import ComiteGcc14Pai2027 from './secciones/ComiteGcc14Pai2027.vue'
import ComiteGcc15HallazgosPai from './secciones/ComiteGcc15HallazgosPai.vue'
import ComiteGcc16DatoMoviliza from './secciones/ComiteGcc16DatoMoviliza.vue'
import ComiteGcc17EspaciosConvencionales from './secciones/ComiteGcc17EspaciosConvencionales.vue'
import ComiteGcc18EspaciosNoConvencionales from './secciones/ComiteGcc18EspaciosNoConvencionales.vue'
import ComiteGcc19Posicionamiento from './secciones/ComiteGcc19Posicionamiento.vue'
import ComiteGcc20DatosPantallas from './secciones/ComiteGcc20DatosPantallas.vue'

const route = useRoute()
const router = useRouter()
const presentation = ref(null)
let navigating = false
const components = {
  portada: ComiteGcc01Portada,
  agenda: ComiteGcc02Agenda,
  invitados: ComiteGcc03Invitados,
  eventos: ComiteGcc04Eventos,
  'espacios-convencionales': ComiteGcc17EspaciosConvencionales,
  'espacios-no-convencionales': ComiteGcc18EspaciosNoConvencionales,
  posicionamiento: ComiteGcc19Posicionamiento,
  publicaciones: ComiteGcc13Publicaciones,
  pai: ComiteGcc05Pai,
  operacion: ComiteGcc06Operacion,
  'datos-calle': ComiteGcc07DatosCalle,
  'datos-calle-metodologia': ComiteGcc11DatosCalleMetodologia,
  'datos-calle-cifras': ComiteGcc08DatosCalleCifras,
  'datos-calle-activaciones': ComiteGcc12DatosCalleActivaciones,
  dataviz: ComiteGcc09Dataviz,
  conclusiones: ComiteGcc10ConclusionesPai,
  'solicitudes-2027': ComiteGcc14Pai2027,
  'hallazgos-pai': ComiteGcc15HallazgosPai,
  'datos-calle-testimonio': ComiteGcc16DatoMoviliza,
  'datos-calle-pantallas': ComiteGcc20DatosPantallas,
}
const sections = slideSections.map((section) => ({
  ...section,
  component: components[section.id],
}))
const currentSection = computed(
  () => sections.find((section) => section.id === route.query.seccion) || sections[0],
)

async function navigateWithArrows(event) {
  if (
    !['ArrowRight', 'ArrowLeft'].includes(event.key) ||
    event.defaultPrevented ||
    event.repeat ||
    event.isComposing ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    navigating
  )
    return
  const target = event.target
  if (!(target instanceof Element)) return
  // Keep native controls, open menus and modal navigation independent of the slides.
  if (
    (target !== document.body && !presentation.value?.contains(target)) ||
    target.closest(
      'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="slider"], [role="combobox"], [role="listbox"], [role="spinbutton"], [role="tree"], [role="grid"], [role="tablist"]',
    ) ||
    presentation.value?.querySelector(
      'dialog[open], [aria-modal="true"], .gcc-navigation [aria-expanded="true"]',
    )
  )
    return
  const index = sections.findIndex((section) => section.id === currentSection.value.id)
  const next = sections[index + (event.key === 'ArrowRight' ? 1 : -1)]
  event.preventDefault()
  if (!next) return
  navigating = true
  try {
    await router.push({ path: route.path, query: { ...route.query, seccion: next.id } })
    await nextTick()
    presentation.value?.focus({ preventScroll: true })
    presentation.value?.scrollIntoView({ block: 'start' })
  } finally {
    navigating = false
  }
}
onMounted(() => document.addEventListener('keydown', navigateWithArrows))
onBeforeUnmount(() => document.removeEventListener('keydown', navigateWithArrows))
</script>

<style scoped>
.comite-gcc {
  --gcc-background: #f3f0eb;
  --gcc-ink: #434342;
  --gcc-purple: #703ca5;
  --gcc-green: #50c878;
  --gcc-green-rgb: 80 200 120;
  --gcc-green-dark: #23733f;
  --gcc-green-dark-rgb: 35 115 63;
  --gcc-green-deep: #19572f;
  --gcc-green-strong: #2e8b4f;
  --gcc-green-soft: #e1f2e6;
  --gcc-green-surface: #ebf6ee;
  --gcc-green-border: #93c7a4;
  --gcc-green-muted: #689d79;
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

.comite-gcc:focus {
  outline: none;
}

@media (max-width: 767.98px) {
  .comite-gcc {
    --gcc-navigation-height: 3.5rem;
    --gcc-slide-padding-x: 7cqw;
    --gcc-slide-padding-y: 1.5rem;
  }
}
</style>
