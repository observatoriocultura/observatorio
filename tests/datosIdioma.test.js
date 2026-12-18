import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createI18n } from 'vue-i18n'

const read = (lang) =>
  JSON.parse(
    readFileSync(
      new URL(`../src/views/divulgacion/datos_a_la_calle/locales/${lang}.json`, import.meta.url),
      'utf8',
    ),
  )
const es = read('es')
const en = read('en')
const flatten = (object, prefix = '') =>
  Object.entries(object).flatMap(([key, value]) =>
    typeof value === 'string' ? [[`${prefix}${key}`, value]] : flatten(value, `${prefix}${key}.`),
  )

test('ES y EN contienen las mismas claves y variables de interpolación', () => {
  const spanish = flatten(es)
  const english = new Map(flatten(en))
  assert.equal(spanish.length, english.size)
  for (const [key, value] of spanish) {
    assert.ok(english.get(key)?.trim(), key)
    assert.ok(!/[ÃÂ]|â€/.test(value), `Codificación ES: ${key}`)
    assert.ok(!/[ÃÂ]|â€/.test(english.get(key)), `Codificación EN: ${key}`)
    const variables = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()
    assert.deepEqual(variables(value), variables(english.get(key)), key)
  }
})

test('Vue I18n interpreta los mensajes, plurales y preguntas en ambos idiomas', () => {
  const composer = createI18n({ legacy: false, messages: { es, en } }).global
  for (const locale of ['es', 'en']) {
    for (const [key] of flatten(locale === 'es' ? es : en)) {
      const result = composer.t(
        key,
        { count: 2, current: 4, total: 6, title: 'Example' },
        { locale, plural: 2 },
      )
      assert.notEqual(result, key)
      assert.ok(!result.includes('{count}'), key)
    }
  }
  assert.equal(composer.t('common.events', { count: 1 }, { locale: 'en', plural: 1 }), '1 event')
  assert.equal(composer.t('common.events', { count: 3 }, { locale: 'en', plural: 3 }), '3 events')
  assert.equal(
    composer.t('questions.enamorarse_alguien_opuesto.opcion_1', {}, { locale: 'en' }),
    'Very likely',
  )
  assert.ok(composer.t('common.titleCycle', {}, { locale: 'en' }).includes('Datos a la Calle'))
})
