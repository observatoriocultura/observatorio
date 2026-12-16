// Shared order and labels for the presentation menu and agenda.
export const presentationSections = [
  { id: 'portada', label: 'Inicio' },
  { id: 'invitados', label: 'Quórum' },
  {
    id: 'que-hicimos',
    label: '¿Qué hicimos?',
    description: 'Encuentros, divulgación y capacidades del Observatorio durante 2026.',
    children: [
      { id: 'eventos', label: 'Eventos' },
      {
        id: 'datos-calle',
        label: 'Datos a la calle — Estrategia',
        agendaLabel: 'Datos a la calle',
      },
      { id: 'datos-calle-cifras', label: 'Datos a la calle — Cifras 2026', agendaHidden: true },
      { id: 'publicaciones', label: 'Publicaciones', pending: true },
      { id: 'operacion', label: 'Operación de Analítica en 2026' },
      { id: 'dataviz', label: 'Contenidos y Dataviz' },
    ],
  },
  {
    id: 'pai-2026',
    label: 'PAI 2026',
    description: 'Investigaciones y aprendizajes para orientar las decisiones.',
    children: [
      { id: 'pai', label: 'Explorador de Investigaciones' },
      { id: 'conclusiones', label: 'Conclusiones PAI' },
    ],
  },
  {
    id: 'pai-2027',
    label: 'PAI 2027',
    description: 'Próximas preguntas y necesidades de conocimiento.',
    children: [
      { id: 'solicitudes-2027', label: 'Apertura de recepción de solicitudes', pending: true },
    ],
  },
]

export const agendaSection = { id: 'agenda', label: 'Agenda' }

export const navigationSections = [
  presentationSections[0],
  agendaSection,
  ...presentationSections.slice(1),
]

export const slideSections = navigationSections
  .flatMap((section) => section.children ?? [section])
  .filter((section) => !section.pending)
