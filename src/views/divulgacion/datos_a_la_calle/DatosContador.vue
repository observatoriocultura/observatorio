<script setup>
import { useDatosIdioma } from './i18n.js'
const { intlLocale } = useDatosIdioma()
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({ value: { type: Number, required: true } })
const element = ref(null)
const displayed = ref(0)
const format = (value) => new Intl.NumberFormat(intlLocale.value).format(value)
let observer
let frame
let motion
let started = false

function finish() {
  started = true
  observer?.disconnect()
  cancelAnimationFrame(frame)
  displayed.value = props.value
}

function start() {
  if (started) return
  started = true
  observer?.disconnect()
  let startTime
  const tick = (time) => {
    startTime ??= time
    const progress = Math.min((time - startTime) / 1000, 1)
    displayed.value = Math.floor(props.value * (1 - (1 - progress) ** 3))
    if (progress < 1) frame = requestAnimationFrame(tick)
    else displayed.value = props.value
  }
  frame = requestAnimationFrame(tick)
}

function onMotionChange() {
  if (motion.matches) finish()
}

// A refreshed value must remain accurate without replaying the animation.
watch(
  () => props.value,
  () => {
    if (started) finish()
  },
)

onMounted(() => {
  motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  motion.addEventListener('change', onMotionChange)
  if (motion.matches || !('IntersectionObserver' in window)) {
    finish()
    return
  }
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) start()
    },
    { threshold: 0.5 },
  )
  observer.observe(element.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
  motion?.removeEventListener('change', onMotionChange)
})
</script>

<template>
  <span ref="element">
    <span aria-hidden="true">{{ format(displayed) }}</span>
    <span class="counter-accessible">{{ format(value) }}</span>
  </span>
</template>

<style scoped>
.counter-accessible {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
