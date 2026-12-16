import * as charts from 'echarts/core'
import { BarChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import { CanvasRenderer, SVGRenderer } from 'echarts/renderers'

charts.use([
  BarChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  CanvasRenderer,
  SVGRenderer,
])

const assetBase = `${import.meta.env.BASE_URL}content/2026/clases_de_pelicula/`

// Each mounted view owns its queries, requests, charts and observers. The original
// rendering algorithms stay local to that instance instead of sharing globals.
export function createScope(host) {
  const owner = host.ownerDocument
  const abort = new AbortController()
  const observers = new Set()
  const instances = new Set()
  const listeners = []
  const ready = []
  const frames = new Set()
  const timers = new Set()
  let disposed = false
  const document = {
    readyState: 'complete',
    getElementById: (id) => host.querySelector(`#${CSS.escape(id)}`),
    querySelector: (selector) => host.querySelector(selector),
    querySelectorAll: (selector) => host.querySelectorAll(selector),
    createElement: (...args) => owner.createElement(...args),
    createElementNS: (...args) => owner.createElementNS(...args),
    addEventListener(event, callback) {
      if (event === 'DOMContentLoaded') ready.push(callback)
    },
  }
  const window = {
    matchMedia: (query) => globalThis.matchMedia(query),
    addEventListener(event, callback) {
      globalThis.addEventListener(event, callback)
      listeners.push([event, callback])
    },
    // Instrument switches only notify this view's charts.
    dispatchEvent(event) {
      if (!disposed)
        listeners.filter(([name]) => name === event.type).forEach(([, fn]) => fn(event))
    },
  }
  const echarts = {
    init(container, theme, options) {
      const chart = charts.init(
        container,
        theme ?? { textStyle: { fontFamily: 'Nunito Sans, sans-serif' } },
        options,
      )
      instances.add(chart)
      const dispose = chart.dispose.bind(chart)
      chart.dispose = () => {
        instances.delete(chart)
        if (!chart.isDisposed()) dispose()
      }
      return chart
    },
  }
  window.echarts = echarts
  class ResizeObserver extends globalThis.ResizeObserver {
    constructor(callback) {
      super((...args) => {
        if (!disposed) callback(...args)
      })
      observers.add(this)
    }
    disconnect() {
      super.disconnect()
      observers.delete(this)
    }
  }
  const pendingAfterDispose = () => new Promise(() => {})
  async function fetch(path) {
    try {
      const response = await globalThis.fetch(assetBase + path, { signal: abort.signal })
      if (disposed) return pendingAfterDispose()
      return {
        ok: response.ok,
        status: response.status,
        async json() {
          const data = await response.json()
          return disposed ? pendingAfterDispose() : data
        },
      }
    } catch (error) {
      if (disposed) return pendingAfterDispose()
      throw error
    }
  }
  return {
    document,
    window,
    ResizeObserver,
    fetch,
    echarts,
    requestAnimationFrame(callback) {
      const id = globalThis.requestAnimationFrame(() => {
        frames.delete(id)
        if (!disposed) callback()
      })
      frames.add(id)
      return id
    },
    setTimeout(callback, delay) {
      const id = globalThis.setTimeout(() => {
        timers.delete(id)
        if (!disposed) callback()
      }, delay)
      timers.add(id)
      return id
    },
    start() {
      ready.forEach((callback) => callback())
    },
    dispose() {
      disposed = true
      abort.abort()
      frames.forEach((id) => globalThis.cancelAnimationFrame(id))
      timers.forEach((id) => globalThis.clearTimeout(id))
      observers.forEach((observer) => observer.disconnect())
      instances.forEach((chart) => chart.dispose())
      listeners.forEach(([name, callback]) => globalThis.removeEventListener(name, callback))
      ready.length = 0
    },
  }
}
