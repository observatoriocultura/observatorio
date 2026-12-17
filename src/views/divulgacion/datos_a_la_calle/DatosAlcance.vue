<script setup>
import { useDatosIdioma } from './i18n.js'
const { t, intlLocale } = useDatosIdioma()
import { computed, onMounted, ref } from 'vue'
import { loadAlcance, REGISTRO_URL } from './datosAlcance.js'
import DatosContador from './DatosContador.vue'

const data = ref(null)
const loading = ref(true)
const error = ref(false)
const consultedDate = ref(null)
const consultedAt = computed(() =>
  consultedDate.value
    ? new Intl.DateTimeFormat(intlLocale.value, {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'America/Bogota',
      }).format(consultedDate.value)
    : '',
)
const number = (value) => new Intl.NumberFormat(intlLocale.value).format(value)
const period = computed(() =>
  data.value
    ? [...new Set([...data.value.years, ...data.value.participationYears])].sort().join(' · ')
    : t('common.register'),
)
const largest = computed(() =>
  Math.max(1, ...(data.value?.events.map((event) => event.total ?? 0) ?? [])),
)
const metrics = computed(() =>
  data.value
    ? [
        {
          value: data.value.measuredEvents,
          label: t('reach.text001'),
          note: `${t('reach.text002')} (${data.value.years.join('–')})`,
          icon: 'bi-geo-alt',
        },
        {
          value: data.value.questions,
          label: t('reach.text003'),
          note: `${t('reach.text004')} (${data.value.years.join('–')})`,
          icon: 'bi-chat-square-quote',
        },
        {
          value: data.value.recordedParticipations,
          label: t('reach.participationsLabel'),
          note: t('reach.participationsNote'),
          icon: 'bi-chat-dots',
        },
      ]
    : [],
)

function questionLabel(question) {
  return question.key && t(`questions.${question.key}.title`) !== `questions.${question.key}.title`
    ? t(`questions.${question.key}.title`)
    : question.title
}
function optionLabel(question, option) {
  const key = `questions.${question.key}.${option.key}`
  const label = t(key)
  return label === key ? option.label : label
}
function dateLabel(event) {
  const format = (value) => {
    const [day, month, year] = value.split('/').map(Number)
    if (!day || !month || !year) return value || t('common.dateUnknown')
    return new Intl.DateTimeFormat(intlLocale.value, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(year, month - 1, day)))
  }
  return event.end && event.end !== event.start
    ? `${format(event.start)} — ${format(event.end)}`
    : format(event.start)
}

async function refresh() {
  loading.value = true
  error.value = false
  data.value = null
  try {
    data.value = await loadAlcance()
    consultedDate.value = new Date()
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}
onMounted(refresh)
</script>

<template>
  <section
    id="dalc-cifras"
    class="reach"
    aria-labelledby="reach-title"
    tabindex="-1"
    :aria-busy="loading"
  >
    <div class="reach-shell">
      <header class="reach-heading">
        <div>
          <p class="reach-eyebrow">{{ t('reach.text007') }}</p>
          <h1 id="reach-title">
            {{ t('reach.text008') }} <br />
            {{ t('reach.text009') }} <span> {{ t('reach.conversation') }} </span>
          </h1>
        </div>
        <p class="reach-intro">{{ t('reach.text010') }}</p>
      </header>

      <div v-if="loading" class="reach-state" role="status">
        <i class="bi bi-three-dots" aria-hidden="true"></i> {{ t('reach.text011') }}
      </div>
      <div v-else-if="error" class="reach-state" role="alert">
        <h3>{{ t('reach.text012') }}</h3>
        <p>{{ t('reach.text013') }}</p>
        <button type="button" @click="refresh">
          {{ t('reach.text014') }} <i class="bi bi-arrow-clockwise" aria-hidden="true"></i>
        </button>
      </div>
      <div
        v-else-if="!data.measuredEvents && data.recordedParticipations === null"
        class="reach-state"
        role="status"
      >
        {{ t('reach.text015') }}
      </div>
      <template v-else>
        <div class="reach-period">
          <span class="period-dot" aria-hidden="true"></span> {{ t('reach.text016') }}
          <strong>{{ period }}</strong>
        </div>
        <div class="reach-metrics">
          <article
            v-for="(metric, index) in metrics"
            :key="metric.label"
            class="reach-metric"
            :class="`metric-${index}`"
          >
            <i :class="['bi', metric.icon]" aria-hidden="true"></i>
            <p class="metric-number">
              <DatosContador v-if="metric.value !== null" :value="metric.value" />
              <span v-else
                >—<span class="sr-only">{{ t('common.noData') }}</span></span
              >
            </p>
            <h3>{{ metric.label }}</h3>
            <p>{{ metric.note }}</p>
          </article>
        </div>
        <p class="reach-scope">{{ t('reach.text017') }}</p>

        <div class="reach-stories">
          <article class="story-applications">
            <span class="story-kicker"> {{ t('reach.text018') }} </span>
            <h3>{{ number(data.applications) }} {{ t('reach.text019') }}</h3>
            <p>{{ t('reach.text020') }}</p>
          </article>
          <article v-if="data.recurringQuestion?.applications > 1" class="story-question">
            <span class="story-kicker"> {{ t('reach.text021') }} </span>
            <blockquote>{{ questionLabel(data.recurringQuestion) }}</blockquote>
            <p>
              {{ t('reach.text022') }}
              <strong
                >{{ t('common.events', { count: data.recurringQuestion.applications }) }} </strong
              >.
            </p>
          </article>
        </div>

        <div class="events-heading">
          <div>
            <p class="reach-eyebrow">{{ t('reach.text024') }}</p>
            <h3>{{ t('reach.text025') }}</h3>
          </div>
          <p>{{ t('reach.text026') }}</p>
        </div>
        <div class="reach-events">
          <article
            v-for="(event, index) in data.events"
            :key="event.id"
            class="reach-event"
            :class="{ 'event-pending': event.total === null }"
          >
            <div class="event-overview">
              <span class="event-index" aria-hidden="true">{{
                String(index + 1).padStart(2, '0')
              }}</span>
              <div class="event-name">
                <p>{{ dateLabel(event) }}</p>
                <h4>
                  {{
                    event.name === 'Festival Cordillera (opcional)'
                      ? t('common.cordillera')
                      : event.name
                  }}
                </h4>
              </div>
              <div class="event-total">
                <strong>{{
                  event.total === null ? t('common.pending') : number(event.total)
                }}</strong
                ><span>{{
                  event.total === null ? t('common.notAvailable') : t('reach.text005')
                }}</span>
              </div>
            </div>
            <div v-if="event.total !== null" class="event-bar" aria-hidden="true">
              <span :style="{ width: `${(event.total / largest) * 100}%` }"></span>
            </div>
            <div class="event-meta">
              <span>{{ t('common.questions', { count: event.measuredQuestions }) }} </span
              ><span v-if="event.questions.length > event.measuredQuestions"
                >{{ number(event.questions.length - event.measuredQuestions) }}
                {{ t('reach.text028') }}
              </span>
            </div>
            <details v-if="event.measuredQuestions" class="event-detail">
              <summary>
                {{ t('reach.text029') }} <i class="bi bi-plus-lg" aria-hidden="true"></i>
              </summary>
              <div class="event-questions">
                <article
                  v-for="question in event.questions.filter((question) => question.measured)"
                  :key="question.id"
                  class="event-question"
                >
                  <h5>{{ questionLabel(question) }}</h5>
                  <p class="question-total">
                    {{
                      question.total === null
                        ? t('common.noCount')
                        : t('common.responses', { count: question.total })
                    }}<span v-if="question.measured && question.hasMissing">
                      {{ t('reach.text030') }}
                    </span>
                  </p>
                  <ul>
                    <li
                      v-for="option in question.options.filter((option) => option.count !== null)"
                      :key="option.key"
                    >
                      <span>{{ optionLabel(question, option) }}</span
                      ><strong>{{
                        option.count === null ? t('common.noData') : number(option.count)
                      }}</strong>
                    </li>
                  </ul>
                </article>
              </div>
            </details>
          </article>
        </div>

        <aside class="reach-notes" :aria-label="t('reach.text031')">
          <i class="bi bi-info-circle" aria-hidden="true"></i>
          <div>
            <h3>{{ t('reach.text032') }}</h3>
            <p>{{ t('reach.text033') }}</p>
            <p v-if="data.pending">
              {{ t('reach.text034') }} {{ number(data.pending) }} {{ t('reach.text035') }}
            </p>
            <p>{{ t('reach.text036') }}</p>
            <a :href="REGISTRO_URL" target="_blank" rel="noopener noreferrer">
              {{ t('reach.text037') }} <i class="bi bi-arrow-up-right" aria-hidden="true"></i
              ><span class="sr-only"> {{ t('home.text114') }} </span></a
            >
            <small> {{ t('reach.text038') }} {{ consultedAt }} {{ t('reach.text039') }} </small>
          </div>
        </aside>
      </template>
    </div>
  </section>
</template>

<style scoped>
.reach {
  --purple: #623ce6;
  --ink: #292044;
  --yellow: #f4da47;
  padding: clamp(3.5rem, 7vw, 7rem) 0;
  background: #f1edf9;
  color: var(--ink);
  scroll-margin-top: 6rem;
}
.reach-shell {
  width: min(1180px, calc(100% - 3rem));
  margin: auto;
}
.reach-heading {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 3rem;
  align-items: end;
  margin-bottom: 2.5rem;
}
.reach-eyebrow,
.story-kicker {
  font-size: 0.76rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-weight: 750;
  margin: 0 0 1rem;
}
.reach h1 {
  font-size: clamp(2.2rem, 4.5vw, 3.75rem);
  line-height: 1.08;
  letter-spacing: -0.045em;
  font-weight: 800;
  margin: 0;
}
.reach h1 span {
  color: var(--purple);
}
.reach-intro {
  max-width: 31rem;
  font-size: 1.07rem;
  line-height: 1.75;
  margin: 0;
}
.reach-period {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.83rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}
.reach-period strong {
  margin-left: auto;
  background: var(--ink);
  color: white;
  border-radius: 2rem;
  padding: 0.3rem 0.9rem;
}
.period-dot {
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 50%;
  background: var(--purple);
}
.reach-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}
.reach-metric {
  position: relative;
  padding: clamp(1.4rem, 3vw, 2.5rem);
  border-radius: 1.4rem;
  overflow: hidden;
}
.metric-0 {
  background: var(--purple);
  color: white;
}
.metric-1 {
  background: var(--yellow);
}
.metric-2 {
  background: #edbdd7;
}
.reach-metric > i {
  display: block;
  font-size: 1.6rem;
  margin-bottom: 1.5rem;
}
.metric-number {
  font-size: clamp(3.4rem, 6vw, 5.7rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.055em;
  margin: 0 0 0.7rem;
  font-variant-numeric: tabular-nums;
}
.reach-metric h3 {
  font-size: 1.13rem;
  font-weight: 750;
  margin-bottom: 0.75rem;
}
.reach-metric > p:last-child {
  font-size: 0.85rem;
  line-height: 1.6;
  margin: 0;
  max-width: 16rem;
}
.reach-scope {
  font-size: 0.83rem;
  line-height: 1.7;
  max-width: 58rem;
  margin: 1.2rem 0 2.5rem;
}
.reach-stories {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin: 0 0 4rem;
}
.reach-stories article {
  border-radius: 1.2rem;
  padding: 2rem;
}
.story-applications {
  background: var(--ink);
  color: white;
}
.story-question {
  background: #fffdf4;
  border: 1px solid #ded6ed;
}
.story-kicker {
  display: block;
  font-size: 0.68rem;
}
.reach-stories h3,
.reach-stories blockquote {
  font-size: 1.5rem;
  line-height: 1.35;
  letter-spacing: -0.02em;
  font-weight: 700;
  margin: 0 0 1rem;
}
.reach-stories p {
  line-height: 1.7;
  font-size: 0.92rem;
  margin: 0;
}
.events-heading {
  display: flex;
  align-items: end;
  gap: 3rem;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}
.events-heading h3 {
  font-size: clamp(1.8rem, 3vw, 2.5rem);
  font-weight: 750;
  letter-spacing: -0.035em;
  margin: 0;
}
.events-heading > p {
  max-width: 22rem;
  font-size: 0.92rem;
  line-height: 1.7;
  margin: 0;
}
.reach-events {
  display: grid;
  gap: 0.9rem;
}
.reach-event {
  padding: 1.6rem 2rem 0;
  border: 1px solid #e0daec;
  border-radius: 1.2rem;
  background: white;
}
.event-overview {
  display: flex;
  align-items: center;
  gap: 1.3rem;
}
.event-index {
  color: var(--purple);
  font-size: 0.8rem;
  align-self: start;
  margin-top: 0.3rem;
  font-weight: 750;
}
.event-name {
  flex: 1;
}
.event-name p {
  font-size: 0.77rem;
  margin: 0 0 0.35rem;
  color: #635b74;
}
.event-name h4 {
  font-size: 1.2rem;
  font-weight: 750;
  margin: 0;
}
.event-total {
  text-align: right;
}
.event-total strong {
  display: block;
  font-size: 2rem;
  line-height: 1.2;
  letter-spacing: -0.035em;
}
.event-total span {
  font-size: 0.75rem;
}
.event-bar {
  height: 0.4rem;
  border-radius: 1rem;
  background: #f1edf9;
  margin: 1.4rem 0 0.8rem;
  overflow: hidden;
}
.event-bar span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--purple);
}
.reach-event:nth-child(2n) .event-bar span {
  background: #ab4080;
}
.event-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  font-size: 0.76rem;
  color: #635b74;
  margin: 0.8rem 0;
}
.event-detail summary {
  cursor: pointer;
  font-size: 0.83rem;
  font-weight: 650;
  padding: 1rem 0;
  border-top: 1px solid #eee9f4;
}
.event-detail summary i {
  float: right;
}
.event-detail[open] summary i {
  transform: rotate(45deg);
}
.event-questions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  padding-bottom: 1.5rem;
}
.event-question {
  padding: 1.2rem;
  background: #faf9fc;
  border-radius: 0.75rem;
  min-width: 0;
}
.event-question h5 {
  font-size: 0.97rem;
  font-weight: 700;
  line-height: 1.5;
  margin: 0 0 0.5rem;
}
.question-total {
  font-size: 0.75rem;
  color: #635b74;
}
.event-question ul {
  padding: 0;
  margin: 0;
  list-style: none;
}
.event-question li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  border-top: 1px solid #e7e1ef;
  padding: 0.5rem 0;
  font-size: 0.82rem;
}
.event-question li strong {
  flex-shrink: 0;
}
.event-pending {
  background: #f8f6fc;
}
.event-pending .event-total strong {
  font-size: 1rem;
  letter-spacing: 0;
}
.reach-notes {
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #d8cee9;
  font-size: 0.81rem;
  line-height: 1.7;
}
.reach-notes > i {
  font-size: 1.2rem;
  color: var(--purple);
}
.reach-notes h3 {
  font-size: 0.93rem;
  font-weight: 750;
}
.reach-notes p {
  margin: 0 0 0.55rem;
  max-width: 64rem;
}
.reach-notes a {
  color: #4e29c4;
  font-weight: 700;
  text-underline-offset: 3px;
}
.reach-notes small {
  display: block;
  margin-top: 0.6rem;
}
.reach-state {
  padding: 3rem 1.5rem;
  background: white;
  border-radius: 1rem;
  line-height: 1.7;
}
.reach-state h3 {
  font-size: 1.2rem;
}
.reach-state button {
  border: 0;
  border-radius: 2rem;
  padding: 0.7rem 1.2rem;
  background: var(--purple);
  color: white;
  font-weight: 650;
}
.reach :is(a, button, summary):focus-visible {
  outline: 3px solid var(--purple);
  outline-offset: 5px;
}
.sr-only {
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
@media (max-width: 760px) {
  .reach-heading {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
  .reach-metrics {
    grid-template-columns: 1fr;
  }
  .reach-metric {
    padding: 1.5rem;
  }
  .reach-metric > i {
    position: absolute;
    right: 1.5rem;
    top: 1.5rem;
  }
  .reach-metric > p:last-child {
    max-width: none;
  }
  .reach-stories {
    grid-template-columns: 1fr;
    gap: 0.8rem;
    margin-bottom: 3rem;
  }
  .reach-stories article {
    padding: 1.5rem;
  }
  .events-heading {
    display: block;
  }
  .events-heading > p {
    margin-top: 1rem;
  }
  .reach-event {
    padding: 1.2rem 1.2rem 0;
  }
  .event-overview {
    flex-wrap: wrap;
    gap: 0.7rem;
  }
  .event-name {
    flex-basis: calc(100% - 3rem);
  }
  .event-total {
    text-align: left;
    padding-left: 1.8rem;
  }
  .event-questions {
    grid-template-columns: 1fr;
  }
}
</style>
