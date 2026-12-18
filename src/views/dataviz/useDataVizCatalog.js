import { computed, onMounted, ref } from 'vue'
import { fetchGoogleSheetCsv } from '../../utils/googleSheets'

const sheetFileId = '1K4Ly_hU0j6-bIo-SAtXHMeBiizrUEsg4w8XE8o5Lpik'
const baseUrl = import.meta.env.BASE_URL
const defaultThumbnailUrl = `${baseUrl}resources/images/app/portada_16_9.jpg`

const normalizeText = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

// Los enlaces de la hoja se usan tanto en las tarjetas como en el catálogo imprimible.
const getPublicUrl = (value) => {
  const url = value?.trim() || ''
  return /^https?:\/\//i.test(url) ? url : ''
}

const normalizeDashboard = (row, index) => {
  const startYear = row.year_desde?.trim()
  const endYear = row.year_hasta?.trim()
  const preparationYear = row.year_preparacion?.trim() || ''
  const period =
    startYear && endYear && startYear !== endYear
      ? `${startYear}–${endYear}`
      : startYear || endYear || ''
  const link = getPublicUrl(row.link) || getPublicUrl(row.url_publicacion)
  const publicationUrl = getPublicUrl(row.url_publicacion)
  const annexesUrl = getPublicUrl(row.url_carpeta_anexos)

  return {
    id: row.id?.trim() || row.codigo?.trim() || `tablero-${index}`,
    code: row.codigo?.trim() || '',
    title: row.nombre?.trim() || row.titulo?.trim() || 'Tablero sin título',
    description: row.descripcion?.trim() || '',
    keywords: row.palabras_clave?.trim() || '',
    theme: row.tema?.trim() || '',
    year: period || preparationYear,
    period,
    yearHasta: endYear || '',
    preparationYear,
    updatedAt: row.actualizado?.trim() || '',
    platform: row.plataforma?.trim() || '',
    type: row.tipo_tablero?.trim() || row.tipo?.trim() || '',
    sourceType: row.tipo?.trim() || '',
    status: row.estado?.trim() || '',
    author: row.elaborado_por?.trim() || '',
    dataSource: row.origen_datos?.trim() || '',
    annexesUrl,
    link,
    links: [
      { label: 'Abrir tablero', url: link },
      { label: 'Publicación', url: publicationUrl },
      { label: 'Anexos', url: annexesUrl },
    ].filter(
      (item, index, items) =>
        item.url && items.findIndex((other) => other.url === item.url) === index,
    ),
    public: ['1', 'si', 'true', 'publico', 'publica'].includes(normalizeText(row.publico)),
  }
}

export const getThumbnailUrl = (dashboard) =>
  `${baseUrl}content/dataviz/thumbnails/${encodeURIComponent(dashboard.id)}.jpg`

export const useDefaultThumbnail = (event) => {
  const image = event.currentTarget
  if (image.dataset.fallbackApplied) return
  image.dataset.fallbackApplied = 'true'
  image.src = defaultThumbnailUrl
}

export function useDataVizCatalog({ includePrivate = false } = {}) {
  const dashboards = ref([])
  const loading = ref(true)
  const errorMessage = ref('')
  const searchInput = ref('')

  const filteredDashboards = computed(() => {
    const terms = normalizeText(searchInput.value).split(/\s+/).filter(Boolean)
    if (!terms.length) return dashboards.value

    return dashboards.value.filter((dashboard) => {
      const searchableText = normalizeText(
        [
          dashboard.code,
          dashboard.title,
          dashboard.description,
          dashboard.keywords,
          dashboard.theme,
          dashboard.year,
          dashboard.preparationYear,
          dashboard.updatedAt,
          dashboard.platform,
          dashboard.type,
          dashboard.sourceType,
          dashboard.status,
          dashboard.author,
          dashboard.dataSource,
        ]
          .filter(Boolean)
          .join(' '),
      )

      return terms.every((term) => searchableText.includes(term))
    })
  })

  const loadDashboards = async () => {
    loading.value = true
    errorMessage.value = ''

    try {
      const rows = await fetchGoogleSheetCsv({ fileId: sheetFileId, gid: '0' })
      dashboards.value = rows
        .map(normalizeDashboard)
        .filter((dashboard) => includePrivate || dashboard.public)
    } catch (error) {
      console.error('No fue posible cargar los tableros de Google Sheets.', error)
      errorMessage.value = 'No fue posible cargar los tableros. Intenta nuevamente más tarde.'
      dashboards.value = []
    } finally {
      loading.value = false
    }
  }

  onMounted(loadDashboards)

  return { dashboards, loading, errorMessage, searchInput, filteredDashboards, loadDashboards }
}
