<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { navigationSections } from '../presentationSections'

const props = defineProps({ currentId: { type: String, required: true } })
const route = useRoute()
const navigation = ref(null)
const openGroup = ref(null)
const mobileOpen = ref(false)
const triggers = new Map()
const panels = new Map()
const destination = (id) => ({ path: route.path, query: { ...route.query, seccion: id } })
const isActive = (section) =>
  section.id === props.currentId || section.children?.some((item) => item.id === props.currentId)
function remember(map, id, element) {
  if (element) map.set(id, element)
  else map.delete(id)
}
function close() {
  openGroup.value = null
  mobileOpen.value = false
}
function toggle(id) {
  openGroup.value = openGroup.value === id ? null : id
}
function toggleMobile() {
  mobileOpen.value = !mobileOpen.value
  openGroup.value = null
}
async function openWithKeyboard(id, last = false) {
  openGroup.value = id
  await nextTick()
  const links = panels.get(id)?.querySelectorAll('a')
  links?.[last ? links.length - 1 : 0]?.focus()
}
function escape(event) {
  if (openGroup.value) {
    triggers.get(openGroup.value)?.focus()
    openGroup.value = null
  } else if (mobileOpen.value) {
    navigation.value?.querySelector('.gcc-navigation__mobile')?.focus()
    mobileOpen.value = false
  } else return
  event.preventDefault()
  event.stopPropagation()
}
function outside(event) {
  if (!navigation.value?.contains(event.target)) close()
}
function focusOutside(event) {
  if (!navigation.value?.contains(event.relatedTarget)) close()
}
watch(() => route.fullPath, close)
onMounted(() => document.addEventListener('pointerdown', outside))
onBeforeUnmount(() => document.removeEventListener('pointerdown', outside))
</script>

<template>
  <nav
    ref="navigation"
    class="gcc-navigation"
    aria-label="Secciones de la presentación"
    @keydown.esc="escape"
    @focusout="focusOutside"
  >
    <button
      class="gcc-navigation__mobile gcc-navigation__link"
      type="button"
      :aria-expanded="mobileOpen"
      aria-controls="gcc-navigation-sections"
      @click="toggleMobile"
    >
      <i class="bi bi-list" aria-hidden="true"></i> Secciones
    </button>
    <ul
      id="gcc-navigation-sections"
      class="gcc-navigation__list"
      :class="{ 'is-open': mobileOpen }"
    >
      <li v-for="section in navigationSections" :key="section.id" class="gcc-navigation__item">
        <button
          v-if="section.children"
          :ref="(el) => remember(triggers, section.id, el)"
          class="gcc-navigation__link"
          :class="{ 'is-active': isActive(section) }"
          type="button"
          :aria-expanded="openGroup === section.id"
          :aria-controls="'gcc-submenu-' + section.id"
          @click="toggle(section.id)"
          @keydown.down.prevent="openWithKeyboard(section.id)"
          @keydown.up.prevent="openWithKeyboard(section.id, true)"
        >
          {{ section.label }}
          <i
            class="bi bi-chevron-down"
            :class="{ 'is-expanded': openGroup === section.id }"
            aria-hidden="true"
          ></i>
        </button>
        <RouterLink
          v-else
          class="gcc-navigation__link"
          :class="{ 'is-active': isActive(section) }"
          :to="destination(section.id)"
          :aria-current="isActive(section) ? 'page' : undefined"
          @click="close"
          >{{ section.label }}</RouterLink
        >
        <ul
          v-if="section.children"
          v-show="openGroup === section.id"
          :id="'gcc-submenu-' + section.id"
          :ref="(el) => remember(panels, section.id, el)"
          class="gcc-navigation__submenu"
          :aria-label="section.label"
        >
          <li v-for="item in section.children" :key="item.id">
            <span
              v-if="item.pending"
              class="gcc-navigation__destination is-pending"
              aria-disabled="true"
            >
              {{ item.label }} <small class="gcc-pending">Pendiente</small>
            </span>
            <RouterLink
              v-else
              class="gcc-navigation__destination"
              :class="{ 'is-current': currentId === item.id }"
              :to="destination(item.id)"
              :aria-current="currentId === item.id ? 'page' : undefined"
              @click="close"
              >{{ item.label }}</RouterLink
            >
          </li>
        </ul>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.gcc-navigation {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: stretch;
  gap: 1rem;
  height: var(--gcc-navigation-height);
  padding-inline: var(--gcc-slide-padding-x);
  border-bottom: 1px solid rgb(67 67 66 / 10%);
  background: var(--gcc-background);
}
.gcc-navigation__list,
.gcc-navigation__submenu {
  margin: 0;
  padding: 0;
  list-style: none;
}
.gcc-navigation__list {
  display: flex;
  gap: clamp(1rem, 2.5cqw, 2.5rem);
}
.gcc-navigation__item {
  position: relative;
}
.gcc-navigation__link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  height: 100%;
  padding: 0;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--gcc-ink);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 800;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
}
.gcc-navigation__link:hover,
.gcc-navigation__link.is-active {
  color: var(--gcc-green-dark);
}
.gcc-navigation__link.is-active {
  border-bottom-color: var(--gcc-green);
}
.gcc-navigation__link .bi-chevron-down {
  font-size: 0.65rem;
}
.gcc-navigation__link .is-expanded {
  transform: rotate(180deg);
}
.gcc-navigation__submenu {
  position: absolute;
  top: calc(100% + 0.4rem);
  left: -0.75rem;
  width: 23rem;
  max-width: calc(100vw - 3rem);
  max-height: calc(100svh - var(--gcc-navigation-height) - 1.5rem);
  overflow-y: auto;
  padding: 0.4rem;
  border: 1px solid rgb(var(--gcc-green-dark-rgb) / 18%);
  border-radius: 0.65rem;
  background: #f8f6f2;
  box-shadow: 0 12px 30px rgb(40 43 38 / 12%);
}
.gcc-navigation__destination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  padding: 0.75rem;
  border-radius: 0.35rem;
  color: var(--gcc-ink);
  font-size: 0.875rem;
  font-weight: 700;
  line-height: 1.35;
  text-decoration: none;
}
a.gcc-navigation__destination:hover,
.gcc-navigation__destination.is-current {
  color: var(--gcc-green-dark);
  background: var(--gcc-green-soft);
}
.is-pending {
  color: #716c65;
}
.gcc-pending {
  flex-shrink: 0;
  padding: 0.2rem 0.4rem;
  border: 1px solid #c8c2b8;
  border-radius: 0.3rem;
  font-size: 0.625rem;
  font-weight: 800;
}
.gcc-navigation a:focus-visible,
.gcc-navigation button:focus-visible {
  outline: 2px solid var(--gcc-green-dark);
  outline-offset: -3px;
  border-radius: 0.3rem;
}
.gcc-navigation__mobile {
  display: none;
}
@container (max-width: 850px) {
  .gcc-navigation {
    padding-left: max(4.5rem, var(--gcc-slide-padding-x));
  }
  .gcc-navigation__mobile {
    display: flex;
  }
  .gcc-navigation__list {
    display: none;
    position: absolute;
    top: 100%;
    left: 1rem;
    right: 1rem;
    padding: 0.65rem;
    max-height: calc(100svh - var(--gcc-navigation-height) - 1rem);
    overflow-y: auto;
    background: #f8f6f2;
    border: 1px solid var(--gcc-green-border);
    border-radius: 0.5rem;
    box-shadow: 0 12px 30px rgb(40 43 38 / 12%);
  }
  .gcc-navigation__list.is-open {
    display: block;
  }
  .gcc-navigation__item > .gcc-navigation__link {
    width: 100%;
    min-height: 2.75rem;
    padding-inline: 0.5rem;
    justify-content: space-between;
  }
  .gcc-navigation__submenu {
    position: static;
    width: 100%;
    max-width: none;
    max-height: none;
    overflow: visible;
    box-shadow: none;
    border: 0;
    border-left: 2px solid var(--gcc-green);
    border-radius: 0;
  }
}
</style>
