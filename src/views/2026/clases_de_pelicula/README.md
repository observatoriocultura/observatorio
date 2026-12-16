# Clases de Película

Migración del sitio de [Mabel Ayala](https://github.com/ayalammabel/clases_peliculas_V2),
tomando como referencia el commit `76cea514b8ff3a5cc3e969d455289b175875eda6`.

La entrada pública es `#/2026/clases-de-pelicula`. Las vistas hijas conservan
la portada, los cuatro instrumentos de docentes, la cartografía y trayectoria
de mediadores, los dos instrumentos de estudiantes y el marco de análisis.

Los componentes Vue contienen las plantillas y usan controladores locales para
conservar los cálculos y el renderizado del origen. `runtime.js` limita las consultas
al contenedor de cada vista y libera solicitudes, gráficos, observadores,
eventos y temporizadores cuando se desmonta. No se cargan scripts remotos.

Los 20 JSON originales están en `public/content/2026/clases_de_pelicula/data`;
11 se usan en los instrumentos actuales y los restantes se conservan como material
de origen. Los logos están en `images` y los estilos en `css`, encapsulados bajo
`.clases-pelicula`. Todas las URL de recursos respetan `import.meta.env.BASE_URL`.

Los estudiantes mantienen separadas las fuentes de sesión (612 respuestas) y
correo (48 respuestas), así como sus bases de análisis específicas. Los porcentajes,
clasificaciones y transcripciones se conservan. Las etiquetas de trayectoria usan
texto simple para evitar un error de ajuste de texto enriquecido de ECharts 5.6.0.

Validación: compilación de producción, ESLint de los archivos de la integración,
integridad de los datos y logos, navegación, instrumentos, fuentes de estudiantes,
testimonios, categorías, recarga directa e historial. Comprobación visual a 390 px
y con el panel lateral expandido y contraído.
