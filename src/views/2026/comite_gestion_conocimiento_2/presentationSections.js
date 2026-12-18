// Shared order and labels for the presentation menu and agenda.
export const presentationSections = [
  { id: 'portada', label: 'Inicio' },
  { id: 'invitados', label: 'Quórum' },
  {
    id: 'que-hicimos',
    label: '¿Qué hicimos?',
    description: 'Encuentros, divulgación y capacidades del Observatorio durante 2026.',
    children: [
      { id: 'eventos', label: 'Espacios clave de difusión' },
      { id: 'espacios-convencionales', label: 'Espacios convencionales' },
      { id: 'espacios-no-convencionales', label: 'Espacios no convencionales' },
      { id: 'posicionamiento', label: 'Posicionamiento nacional e internacional' },
      {
        id: 'datos-calle-metodologia',
        label: 'Datos a la calle — Metodología',
        // Cambiar hidden a false para recuperar la metodología en la presentación.
        hidden: true,
        agendaLabel: 'Datos a la calle',
      },
      {
        id: 'datos-calle',
        label: 'Datos a la calle — Temas de conversación',
        agendaHidden: true,
      },
      {
        id: 'datos-calle-activaciones',
        label: 'Datos a la calle — Estrategia',
        agendaHidden: true,
      },
      { id: 'datos-calle-pantallas', label: 'Datos a la calle — Datos en pantallas gigantes' },
      { id: 'datos-calle-cifras', label: 'Datos a la calle — Cifras 2026', agendaHidden: true },
      {
        id: 'datos-calle-testimonio',
        label: 'Datos a la calle — Dato que moviliza',
        agendaHidden: true,
      },
      { id: 'publicaciones', label: 'Publicaciones' },
    ],
  },
  {
    id: 'pai-2026',
    label: 'PAI 2026',
    description: 'Investigaciones y aprendizajes para orientar las decisiones.',
    children: [
      { id: 'hallazgos-pai', label: 'Hallazgos más significativos' },
      { id: 'pai', label: 'Explorador de Investigaciones' },
      // Cambiar hidden a false para recuperar la vista en la presentación.
      { id: 'conclusiones', label: 'Conclusiones PAI', hidden: true },
      { id: 'operacion', label: 'Operación de Analítica en 2026' },
      { id: 'dataviz', label: 'Contenidos y Dataviz' },
    ],
  },
  {
    id: 'pai-2027',
    label: 'PAI 2027',
    description: 'Próximas preguntas y necesidades de conocimiento.',
    children: [{ id: 'solicitudes-2027', label: 'Apertura de recepción de solicitudes' }],
  },
]

export const agendaSection = { id: 'agenda', label: 'Agenda' }

const activitySection = presentationSections.find((section) => section.id === 'que-hicimos')
const isDatosCalle = (section) => section.id.startsWith('datos-calle')
const datosCalleNavigation = {
  id: 'datos-calle-menu',
  label: 'Datos a la calle',
  children: activitySection.children.filter(isDatosCalle).map((section) => ({
    ...section,
    label: section.label.replace('Datos a la calle — ', ''),
  })),
}

export const navigationSections = [
  presentationSections[0],
  agendaSection,
  presentationSections[1],
  datosCalleNavigation,
  ...presentationSections.slice(2).map((section) =>
    section.id === 'que-hicimos'
      ? {
          ...section,
          label: 'Publicaciones y Difusión',
          children: section.children.filter((item) => !isDatosCalle(item)),
        }
      : section.id === 'pai-2027'
        ? { ...section, label: 'Solicitudes 2027' }
        : section,
  ),
].map((section) =>
  section.children
    ? { ...section, children: section.children.filter((item) => !item.hidden) }
    : section,
)

export const slideSections = navigationSections
  .flatMap((section) => section.children ?? [section])
  .filter((section) => !section.pending)
