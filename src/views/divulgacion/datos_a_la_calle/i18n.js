import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { createI18n } from 'vue-i18n'
import es from './locales/es.json'
import en from './locales/en.json'
const sourceKeys = Object.fromEntries(
  Object.entries(es).flatMap(([group, values]) =>
    Object.entries(values)
      .filter(([, value]) => typeof value === 'string')
      .map(([key, value]) => [value, `${group}.${key}`]),
  ),
)

const i18n = createI18n({ legacy: false, locale: 'es', fallbackLocale: 'es', messages: { es, en } })
export function useDatosIdioma() {
  const route = useRoute()
  const language = computed(() => (route.params.lang === 'en' ? 'en' : 'es'))
  const intlLocale = computed(() => (language.value === 'en' ? 'en-GB' : 'es-CO'))
  const t = (key, params = {}) =>
    i18n.global.t(key, params, {
      locale: language.value,
      ...(typeof params.count === 'number' ? { plural: params.count } : {}),
    })
  const tr = (source) => (sourceKeys[source] ? t(sourceKeys[source]) : source)
  return { language, intlLocale, t, tr }
}
