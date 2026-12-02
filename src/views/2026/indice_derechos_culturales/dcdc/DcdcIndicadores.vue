<script setup>
import IndiceIndicadores from '../compartidos/IndiceIndicadores.vue'
import { GRUPOS } from '../configuracion.js'

defineOptions({ inheritAttrs: false })
</script>

<template>
  <IndiceIndicadores v-bind="$attrs" :configuracion="GRUPOS.DCDC" disposicion="horizontal" />
</template>
