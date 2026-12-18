<template>
  <div ref="host" class="gcc-bubbles">
    <svg :viewBox="'0 0 ' + width + ' ' + height" role="group" :aria-label="label">
      <template v-if="center">
        <line
          v-for="node in layout"
          :key="'link-' + node.id"
          v-show="width >= 480"
          :x1="width / 2"
          :y1="centerY"
          :x2="node.x"
          :y2="node.y"
          class="gcc-bubbles__link"
        />
        <g
          :transform="'translate(' + width / 2 + ',' + centerY + ')'"
          class="gcc-bubbles__center"
          aria-hidden="true"
        >
          <circle r="42" />
          <text y="-10" class="gcc-bubbles__center-name">
            <tspan
              v-for="(line, index) in wrapLabel(center.label, 13)"
              :key="index"
              x="0"
              :dy="index ? 12 : 0"
            >
              {{ line }}
            </tspan>
          </text>
          <text y="25" class="gcc-bubbles__center-count">{{ nodes.length }}</text>
        </g>
      </template>

      <g
        v-for="node in layout"
        :key="node.id"
        class="gcc-bubbles__node"
        :class="{ 'gcc-bubbles__node--study': !!center, 'is-selected': selectedId === node.id }"
        :transform="'translate(' + node.x + ',' + node.y + ')'"
        role="button"
        tabindex="0"
        :aria-label="node.accessibleLabel"
        :aria-pressed="selectedId === node.id"
        @click="emit('select', node.id)"
        @keydown.enter.prevent="emit('select', node.id)"
        @keydown.space.prevent="emit('select', node.id)"
      >
        <title>{{ node.accessibleLabel }}</title>
        <circle :r="Math.max(node.r + 4, 22)" class="gcc-bubbles__hit" />
        <circle
          :r="node.r"
          class="gcc-bubbles__circle"
          :style="center ? { fill: node.color, stroke: node.color } : undefined"
        />
        <template v-if="!center">
          <path
            v-for="segment in node.arcs"
            :key="segment.key"
            :d="segment.path"
            :fill="segment.color"
            class="gcc-bubbles__segment"
          />
          <text
            y="1"
            class="gcc-bubbles__count"
            :style="{ fontSize: Math.max(18, Math.min(38, node.r * 0.65)) + 'px' }"
          >
            {{ node.count }}
          </text>
          <text :y="node.r + 18" class="gcc-bubbles__name">
            <tspan v-for="(line, index) in node.labelLines" :key="index" x="0" :dy="index ? 14 : 0">
              {{ line }}
            </tspan>
          </text>
          <text
            v-if="node.sublabel"
            :y="node.r + 18 + node.labelLines.length * 14"
            class="gcc-bubbles__sublabel"
          >
            {{ node.sublabel }}
          </text>
        </template>
        <template v-else>
          <line
            v-if="width >= 480"
            :x1="node.side * (node.r + 5)"
            :x2="node.nameX + (node.side < 0 ? 7 : -7)"
            y1="0"
            y2="0"
            class="gcc-bubbles__link"
          />
          <rect
            :x="node.side < 0 ? node.nameX - node.nameWidth : node.nameX - 4"
            y="-21"
            :width="node.nameWidth + 4"
            height="42"
            rx="5"
            class="gcc-bubbles__label-hit"
          />
          <text
            :x="node.nameX"
            :y="node.nameLines.length > 1 ? -3 : 4"
            :style="{ textAnchor: node.side < 0 ? 'end' : 'start' }"
            class="gcc-bubbles__study-name"
            aria-hidden="true"
          >
            <tspan
              v-for="(line, index) in node.nameLines"
              :key="index"
              :x="node.nameX"
              :dy="index ? 14 : 0"
            >
              {{ line }}
            </tspan>
          </text>
          <text y="1" class="gcc-bubbles__study-id" :style="{ fill: node.textColor || '#fff' }">
            {{ node.label }}
          </text>
          <circle
            v-if="node.finished"
            :cx="node.r - 1"
            :cy="-node.r + 1"
            r="7"
            class="gcc-bubbles__finished"
          />
          <text v-if="node.finished" :x="node.r - 1" :y="-node.r + 1" class="gcc-bubbles__check">
            ✓
          </text>
        </template>
      </g>
    </svg>
    <p v-if="!nodes.length" class="gcc-bubbles__empty">
      No hay investigaciones para esta selección.
    </p>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { arc, pie, forceCollide, forceSimulation, forceX, forceY } from 'd3'

const props = defineProps({
  nodes: { type: Array, required: true },
  center: { type: Object, default: null },
  selectedId: { type: [String, Number], default: null },
  label: { type: String, required: true },
})
const emit = defineEmits(['select'])
const host = ref(null)
const width = ref(800)
const height = ref(400)
const centerY = computed(() => (width.value < 480 ? 44 : height.value / 2))
let observer

function wrapLabel(value, maxCharacters = 17) {
  const lines = []
  for (const word of value.split(/\s+/)) {
    const last = lines.length - 1
    if (last < 0 || (lines[last] + ' ' + word).length > maxCharacters) lines.push(word)
    else lines[last] += ' ' + word
  }
  return lines
    .slice(0, 2)
    .map((line, index) =>
      index === 1 && lines.length > 2 ? line.slice(0, maxCharacters - 1) + '…' : line,
    )
}

const layout = computed(() => {
  const count = props.nodes.length
  if (!count) return []
  const w = width.value,
    h = height.value
  if (props.center) {
    const compact = w < 480
    const nameWidth = compact ? w - 86 : Math.min(175, w * 0.25)
    const radiusX = Math.max(42, w / 2 - nameWidth - 48)
    const leftCount = Math.ceil(count / 2)
    return props.nodes.map((node, index) => {
      const side = compact || index >= leftCount ? 1 : -1
      const sideCount = side < 0 ? leftCount : count - leftCount
      const sideIndex = side < 0 ? index : index - leftCount
      const y = compact
        ? 110 + index * 62
        : sideCount <= 1
          ? h / 2
          : 32 + (sideIndex * (h - 64)) / (sideCount - 1)
      const relativeY = (y - h / 2) / (h / 2)
      const x = compact
        ? 26
        : w / 2 + side * radiusX * Math.sqrt(Math.max(0.16, 1 - relativeY ** 2))
      return {
        ...node,
        x,
        y,
        r: 19,
        side,
        nameWidth,
        nameX: compact ? 34 : (side < 0 ? nameWidth + 8 : w - nameWidth - 8) - x,
        nameLines: wrapLabel(node.name || node.label, Math.floor(nameWidth / 6.3)),
      }
    })
  }

  const columns = Math.min(count, Math.ceil(Math.sqrt((count * w) / h)))
  const rows = Math.ceil(count / columns)
  const cellHeight = (h - 58) / rows
  const maxRadius = Math.max(
    22,
    Math.min(88, (cellHeight - (count > 12 ? 55 : 45)) / 2, (w / columns - 28) / 2),
  )
  const maxCount = Math.max(...props.nodes.map((node) => node.count))
  const nodes = props.nodes.map((node, index) => {
    const row = Math.floor(index / columns)
    const inRow = Math.min(columns, count - row * columns)
    const tx = (((index % columns) + 0.5) * w) / inRow
    const ty = 10 + (row + 0.5) * cellHeight
    const r = Math.max(12, Math.sqrt(node.count / maxCount) * maxRadius)
    const sectors = pie()
      .sort(null)
      .value((segment) => segment.value)(node.segments)
    const ring = arc()
      .innerRadius(r + 2)
      .outerRadius(r + 6)
    return {
      ...node,
      r,
      tx,
      ty,
      x: tx + Math.cos(index) * 8,
      y: ty + Math.sin(index) * 8,
      labelLines: wrapLabel(
        node.label,
        Math.max(10, Math.min(17, Math.floor((w / columns - 10) / 6))),
      ),
      arcs: sectors.map((segment) => ({
        key: segment.data.key,
        color: segment.data.color,
        path: ring(segment),
      })),
    }
  })
  const simulation = forceSimulation(nodes)
    .force('x', forceX((node) => node.tx).strength(0.3))
    .force('y', forceY((node) => node.ty).strength(0.3))
    .force('collide', forceCollide((node) => node.r + 19).iterations(4))
    .stop()
  simulation.tick(180)
  return nodes.map((node) => ({
    ...node,
    x: Math.max(node.r + 12, Math.min(w - node.r - 12, node.x)),
    y: Math.max(node.r + 10, Math.min(h - node.r - 46, node.y)),
  }))
})

onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    width.value = Math.max(240, entry.contentRect.width)
    height.value = Math.max(280, entry.contentRect.height)
  })
  observer.observe(host.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<style scoped>
.gcc-bubbles {
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 0;
}
svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  font-family: inherit;
}
.gcc-bubbles__node {
  cursor: pointer;
  outline: none;
  animation: gcc-bubble-appear 250ms ease both;
}
@keyframes gcc-bubble-appear {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
.gcc-bubbles__hit {
  fill: transparent;
}
.gcc-bubbles__circle {
  fill: var(--gcc-green-surface);
  stroke: rgb(var(--gcc-green-dark-rgb) / 15%);
  stroke-width: 1;
  transition:
    stroke-width 150ms ease,
    fill 150ms ease;
}
.gcc-bubbles__node:hover .gcc-bubbles__circle,
.gcc-bubbles__node:focus-visible .gcc-bubbles__circle,
.gcc-bubbles__node.is-selected .gcc-bubbles__circle {
  stroke: var(--gcc-ink) !important;
  stroke-width: 3;
}
text {
  text-anchor: middle;
  fill: var(--gcc-ink);
  pointer-events: none;
}
.gcc-bubbles__count {
  dominant-baseline: middle;
  font-weight: 1000;
  fill: var(--gcc-pai-accent, var(--gcc-ink));
  font-variant-numeric: tabular-nums;
}
.gcc-bubbles__name {
  font-size: 12px;
  font-weight: 900;
}
.gcc-bubbles__sublabel {
  font-size: 10px;
  font-weight: 700;
  fill: #64615e;
}
.gcc-bubbles__study-id {
  font-size: 12px;
  font-weight: 900;
  fill: #fff;
  dominant-baseline: middle;
}
.gcc-bubbles__study-name {
  font-size: 12px;
  font-weight: 800;
}
.gcc-bubbles__label-hit {
  fill: var(--gcc-background, #f3f0eb);
  fill-opacity: 0.94;
}
.gcc-bubbles__node:hover .gcc-bubbles__study-name,
.gcc-bubbles__node:focus-visible .gcc-bubbles__study-name,
.gcc-bubbles__node.is-selected .gcc-bubbles__study-name {
  fill: var(--gcc-pai-accent, var(--gcc-ink));
  text-decoration: underline;
}
.gcc-bubbles__link {
  stroke: rgb(67 67 66 / 13%);
  stroke-width: 1;
}
.gcc-bubbles__center circle {
  fill: var(--gcc-background);
  stroke: rgb(var(--gcc-green-dark-rgb) / 22%);
  stroke-width: 1.5;
}
.gcc-bubbles__center-name {
  font-size: 11px;
  font-weight: 900;
}
.gcc-bubbles__center-count {
  font-size: 24px;
  font-weight: 1000;
  fill: var(--gcc-pai-accent, var(--gcc-ink));
}
.gcc-bubbles__finished {
  fill: var(--gcc-background);
  stroke: var(--gcc-ink);
  stroke-width: 1;
}
.gcc-bubbles__check {
  font-size: 9px;
  font-weight: 900;
  dominant-baseline: middle;
}
.gcc-bubbles__empty {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  margin: 0;
  color: #64615e;
  font-size: 0.875rem;
}
@media (prefers-reduced-motion: reduce) {
  .gcc-bubbles__node {
    animation: none;
  }
  .gcc-bubbles__circle {
    transition: none;
  }
}
</style>
