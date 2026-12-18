# Comité de Gestión del Conocimiento Cultural · Sesión 2 de 2026

Esta carpeta contiene la presentación web del Comité de Gestión del Conocimiento Cultural del Sector Cultura, Recreación y Deporte, preparada para la sesión ordinaria del 18 de diciembre de 2026. Presenta la estrategia Datos a la calle, espacios de difusión, publicaciones, hallazgos y alcance del PAI 2026, operación de Analítica y apertura de solicitudes de investigación para 2027.

La presentación forma parte de la plataforma Observatorio. Está construida con componentes Vue y conserva la navegación de la aplicación. Su diseño está pensado para presentarse desde una laptop de 1366 × 768 px; permite desplazamiento vertical cuando el contenido lo requiere.

Este documento describe el estado de la implementación al **17 de diciembre de 2026**. Los archivos del proyecto y sus metadatos son la referencia para posteriores actualizaciones.

## Inicio desde otro dispositivo

Se necesita el repositorio completo, sus imágenes y una versión de Node.js compatible con las dependencias de [package.json](../../../../package.json). Desde la raíz del repositorio:

```sh
npm ci
npm run dev
```

Abrir la dirección que indique Vite y esta ruta:

```text
http://localhost:5173/observatorio/#/2026/comite-gestion-conocimiento-2
```

El puerto puede variar. La base `/observatorio/` está definida en [vite.config.js](../../../../vite.config.js); el enrutador utiliza rutas con `#`. Para abrir una diapositiva concreta se utiliza el parámetro `seccion`, por ejemplo:

```text
http://localhost:5173/observatorio/#/2026/comite-gestion-conocimiento-2?seccion=hallazgos-pai
```

La presentación lee los datos de archivos JSON locales; no necesita consultar Google Sheets durante su visualización. Los videos incrustados, portadas remotas y enlaces externos sí requieren conexión y permisos de acceso en sus servicios. La configuración general del resto de la plataforma se mantiene según las instrucciones del repositorio.

## Estructura y funcionamiento

| Archivo o carpeta                                                                  | Responsabilidad                                                                      |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [ComiteGcc.vue](ComiteGcc.vue)                                                     | Contenedor, selección de vista por ruta, estilos generales y navegación con teclado. |
| [presentationSections.js](presentationSections.js)                                 | Secciones, etiquetas, orden y configuración compartida de menú, agenda y recorrido.  |
| [components/ComiteGccNavegacion.vue](components/ComiteGccNavegacion.vue)           | Menú superior con submenús y adaptación a pantallas pequeñas.                        |
| [components/ComiteGccBurbujas.vue](components/ComiteGccBurbujas.vue)               | Visualización D3 de entidades, direcciones e investigaciones del PAI.                |
| [components/ComiteGccCarruselEventos.vue](components/ComiteGccCarruselEventos.vue) | Carrusel compartido por difusión y activaciones de Datos a la calle.                 |
| [components/ComiteGccGaleria.vue](components/ComiteGccGaleria.vue)                 | Presentación de fotografías y ampliación en un diálogo.                              |
| [composables/useDatosCalle.js](composables/useDatosCalle.js)                       | Carga y agregaciones de los datos de Datos a la calle.                               |
| [styles/datosCalle.css](styles/datosCalle.css)                                     | Estilos compartidos de las vistas de la estrategia.                                  |
| [secciones/](secciones/)                                                           | Componentes de cada diapositiva.                                                     |

El menú muestra **Inicio**, **Agenda**, **Quórum**, **Datos a la calle**, **Publicaciones y Difusión**, **PAI 2026** y **Solicitudes 2027**. La agenda desarrolla los últimos cuatro grupos en bloques con sus subsecciones.

Las flechas derecha e izquierda avanzan o retroceden entre las vistas habilitadas, sin volver al inicio al llegar al extremo. El manejador evita interferir con campos de edición, selectores, pestañas y diálogos o menús abiertos. Un video dentro de un iframe puede gestionar sus propias teclas cuando tiene el foco.

`navigationSections` deriva el menú visible de `presentationSections`, y `slideSections` genera su recorrido. Actualmente los elementos cuyo identificador empieza por `datos-calle` se agrupan en el menú propio de la estrategia. El grupo interno `que-hicimos` se presenta como «Publicaciones y Difusión» y `pai-2027` como «Solicitudes 2027».

### Vistas y orden actual

Los números de los nombres de archivo son históricos: **no determinan el orden de presentación**.

| Grupo                                                 | `seccion`                  | Archivo en `secciones/`                 |
| ----------------------------------------------------- | -------------------------- | --------------------------------------- |
| Inicio                                                | `portada`                  | `ComiteGcc01Portada.vue`                |
| Agenda                                                | `agenda`                   | `ComiteGcc02Agenda.vue`                 |
| Quórum                                                | `invitados`                | `ComiteGcc03Invitados.vue`              |
| Datos a la calle · Metodología                        | `datos-calle-metodologia`  | `ComiteGcc11DatosCalleMetodologia.vue`  |
| Datos a la calle · Estrategia                         | `datos-calle`              | `ComiteGcc07DatosCalle.vue`             |
| Datos a la calle · Activaciones                       | `datos-calle-activaciones` | `ComiteGcc12DatosCalleActivaciones.vue` |
| Datos a la calle · Cifras 2026                        | `datos-calle-cifras`       | `ComiteGcc08DatosCalleCifras.vue`       |
| Datos a la calle · Dato que moviliza                  | `datos-calle-testimonio`   | `ComiteGcc16DatoMoviliza.vue`           |
| Publicaciones y Difusión · Espacios clave de difusión | `eventos`                  | `ComiteGcc04Eventos.vue`                |
| Publicaciones y Difusión · Publicaciones              | `publicaciones`            | `ComiteGcc13Publicaciones.vue`          |
| PAI 2026 · Hallazgos más significativos               | `hallazgos-pai`            | `ComiteGcc15HallazgosPai.vue`           |
| PAI 2026 · Explorador de Investigaciones              | `pai`                      | `ComiteGcc05Pai.vue`                    |
| PAI 2026 · Operación de Analítica en 2026             | `operacion`                | `ComiteGcc06Operacion.vue`              |
| PAI 2026 · Contenidos y Dataviz                       | `dataviz`                  | `ComiteGcc09Dataviz.vue`                |
| Solicitudes 2027                                      | `solicitudes-2027`         | `ComiteGcc14Pai2027.vue`                |

**Conclusiones PAI** conserva `ComiteGcc10ConclusionesPai.vue`, su importación y sus datos, pero tiene `hidden: true` en la configuración. Está excluida del menú, la agenda y las flechas. Como la selección de ruta también se valida contra el recorrido visible, `?seccion=conclusiones` no la activa mientras permanezca oculta. Para recuperarla, cambiar `hidden` a `false` y revisar el orden y los enlaces correspondientes. La propiedad `pending`, si se utiliza, deja una sección señalada como pendiente y fuera del recorrido con flechas.

## Fuentes de origen

El [documento inicial de contexto](https://docs.google.com/document/d/1_bCMmKrxkWO1MeFalGMCTnM2WCVLhFfRqrndR-kwlJA/edit) fue el referente general de la presentación. Las fuentes de trabajo posteriores son las siguientes.

### Archivo de datos del comité

| Contenido               | Hoja de Google Sheets                                                                                                                        | Uso local                                                |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Invitados               | [Invitados · gid 1025782221](https://docs.google.com/spreadsheets/d/1qMu_Qq88fB_Wf_3xZdrxA0z_a4CwQP3EjdUmAzoh1bM/edit?gid=1025782221)        | `invitados.json`                                         |
| Eventos                 | [Eventos · gid 2007929787](https://docs.google.com/spreadsheets/d/1qMu_Qq88fB_Wf_3xZdrxA0z_a4CwQP3EjdUmAzoh1bM/edit?gid=2007929787)          | `eventos.json`                                           |
| Fotografías             | [Galería · gid 2117110560](https://docs.google.com/spreadsheets/d/1qMu_Qq88fB_Wf_3xZdrxA0z_a4CwQP3EjdUmAzoh1bM/edit?gid=2117110560)          | `galeria_eventos.json`                                   |
| Operación de Analítica  | [Mediciones · gid 2102022508](https://docs.google.com/spreadsheets/d/1qMu_Qq88fB_Wf_3xZdrxA0z_a4CwQP3EjdUmAzoh1bM/edit?gid=2102022508)       | `operacion_mediciones.json`, leído por `ComiteGcc06Operacion.vue`.  |
| Publicaciones           | [Publicaciones · gid 766219235](https://docs.google.com/spreadsheets/d/1qMu_Qq88fB_Wf_3xZdrxA0z_a4CwQP3EjdUmAzoh1bM/edit?gid=766219235)      | `publicaciones.json`                                     |
| Hallazgos más novedosos | [Impacto PAI · gid 1981862949](https://docs.google.com/spreadsheets/d/1qMu_Qq88fB_Wf_3xZdrxA0z_a4CwQP3EjdUmAzoh1bM/edit?gid=1981862949)      | Síntesis editorial de columna E en `hallazgos_pai.json`. |
| Conclusiones agrupadas  | [Conclusiones PAI · gid 2044715689](https://docs.google.com/spreadsheets/d/1qMu_Qq88fB_Wf_3xZdrxA0z_a4CwQP3EjdUmAzoh1bM/edit?gid=2044715689) | `conclusiones_pai.json`, vista actualmente oculta.       |

### Otras fuentes

- **PAI:** [listado de investigaciones](https://docs.google.com/spreadsheets/d/1u0WZmcJRNEUEb5kDJtwS2loSNIG7lORmgJuiWdBhMz8/edit?gid=1209666804), [catálogo de variables](https://docs.google.com/spreadsheets/d/1u0WZmcJRNEUEb5kDJtwS2loSNIG7lORmgJuiWdBhMz8/edit?gid=1077472497) y [hallazgos o conclusiones originales](https://docs.google.com/spreadsheets/d/1u0WZmcJRNEUEb5kDJtwS2loSNIG7lORmgJuiWdBhMz8/edit?gid=352378717).
- **Contexto de investigaciones para los hallazgos:** [catálogo JSON en Supabase Storage](https://vkbvmifeinhobmdqqvgo.supabase.co/storage/v1/object/public/investigaciones/meta_pdd_2027/investigaciones.json). Es una referencia de contexto; la diapositiva lee su síntesis local.
- **Datos a la calle:** [registro de eventos, preguntas y respuestas](https://docs.google.com/spreadsheets/d/1w9WxJZZiv_udEYXNacoKsks-LVZvXVCG4yY0Sv97uIU/edit), con hojas `eventos` (718213626), `preguntas` (383325481) y `eventos_preguntas` (837435957). La metodología toma sus textos de [la sección original](../../divulgacion/datos_a_la_calle/) y su archivo `locales/es.json`.
- **Enfoque de la estrategia:** [módulos de la EBC](https://docs.google.com/spreadsheets/d/1WvwyBJbpUZfQo12Krdg4mUYNRFimyeDGlLHhrczQ9t8/edit?gid=452136362) y [estudio sobre impactos de la transformación digital](https://observatoriocultura.github.io/observatorio/#/2026/impactos-transformacion-digital-en-la-cultura). Se destacan los ejes LEO, PACCP, ICC y transformación digital.
- **Dataviz:** [catálogo de tableros](https://docs.google.com/spreadsheets/d/1K4Ly_hU0j6-bIo-SAtXHMeBiizrUEsg4w8XE8o5Lpik/edit#gid=0), utilizado también como referencia por [la sección Dataviz de la plataforma](../../dataviz/).
- **Priorización de solicitudes 2027:** [diapositiva del comité anterior](https://docs.google.com/presentation/d/13o1NWdQoRXM6qOQE68XWnTcfiqgGEks_Q5UFE2gcOCU/edit?slide=id.g3d71ae04a7b_1_0), complementada con la preferencia por datos existentes o registros administrativos.
- **Testimonio «Dato que moviliza»:** [video en Google Drive](https://drive.google.com/file/d/1KOsbc_msM--4wQU0ysq6egbNuLyDxdfO/view). Se incrusta mediante la dirección `/preview` del mismo archivo.

Los nombres y cargos de invitados son una fotografía de la preparación del comité; para nuevas sesiones deben contrastarse con las fuentes institucionales correspondientes, como el [organigrama de la SCRD](https://www.culturarecreacionydeporte.gov.co/es/la-scrd/organigrama).

## Archivos JSON locales

Todos se encuentran en [public/content/2026/comite_gestion_conocimiento_2/data/](../../../../public/content/2026/comite_gestion_conocimiento_2/data/). **No hay sincronización automática con Google Sheets:** una edición en la hoja requiere actualizar el JSON; editar el JSON tampoco escribe en la hoja.

Las peticiones utilizan `import.meta.env.BASE_URL` y rutas `content/...`. La carpeta `public/` forma parte de la ubicación en el repositorio, pero no debe incluirse en la URL del navegador.

| Archivo                 | Estructura y campos principales                                                                                                                                                   | Reglas de uso                                                                                                                               |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `invitados.json`        | Array: `invitado_id`, `nombre`, `cargo`, `entidad`, `area`, `es_encargado`, `nombre_delegado`, `notas`.                                                                           | Identificadores únicos y estables. Entidades distintas de SCRD se resaltan.                                                                 |
| `eventos.json`          | Array: `evento_id`, `nombre`, `descripcion`, `fecha`, `lugar`, `equipo`, `cantidad_galeria`, `es_datos_a_la_calle`, `categoria_1` y enlaces de respaldo.                          | Difusión filtra `"No"`; activaciones filtra `"Sí"`. Fechas en formato `YYYY-MM-DD` o vacías cuando no están disponibles.                    |
| `galeria_eventos.json`  | Array: `archivo_id`, `nombre_archivo`, `evento_id`, `consecutivo_letra`, `display`.                                                                                               | `display: 0` oculta la fotografía; las nuevas fotos visibles se registran con `display: 1`. La relación con eventos depende de `evento_id`. |
| `pai.json`              | Objeto con `fuente`, `catalogo` e `investigaciones`. Cada investigación incluye identificador, nombres, descripción, entidad, dirección, línea, estado, avance y otros atributos. | Mantener las clasificaciones del catálogo y la articulación por entidad/dirección.                                                          |
| `hallazgos_pai.json`    | Objeto con `anio`, `fecha_consulta`, `fuente` y `hallazgos`. Cada hallazgo tiene los cinco campos indicados abajo.                                                                | Síntesis ejecutiva agrupada por investigación y línea; texto plano, sin HTML.                                                               |
| `conclusiones_pai.json` | Objeto con metadatos y `conclusiones`: `conclusion_id`, `tema`, `linea_investigacion`, título, texto, `nivel`, `conclusion_id_padre`, notas.                                      | Nivel 1 general; nivel 2 asociado mediante el identificador del padre. Conservar aunque la vista esté oculta.                               |
| `datos_a_la_calle.json` | Objeto con metadatos, criterios, `eventos`, sus preguntas y opciones, `fotos`, `carpeta_fotos` y `enfoque`.                                                                       | Cantidades `null` representan información pendiente; no deben convertirse en cero.                                                          |
| `dataviz.json`          | Objeto con metadatos, `filtros`, `criterios`, carpeta de imágenes y `visualizaciones`. Incluye título, descripción, tipo, plataforma, estado, año e imágenes.                     | Selección por año de elaboración 2026 y `tipo_uso: "Público"`. No confundir este campo con `publico` ni con el periodo de los datos.        |
| `publicaciones.json`    | Objeto con metadatos y `publicaciones`: identificador, nombre, descripción, `año`, colección y URLs de publicación, archivo y portada.                                            | La vista filtra `año = 2026`. Conservar la **ñ** del nombre de campo.                                                                       |

### Actualizar los hallazgos pendientes

La fuente principal es la **columna E** `parrafo_lo_mas_novedoso_que_sabemos_ahora_que_antes_no` de la hoja Impacto PAI. El HTML generado anteriormente en columna F no es el formato que consume la vista actual.

1. Leer nuevamente la hoja y omitir las filas cuyo párrafo esté vacío.
2. Identificar la línea y la investigación; consolidar los reportes de una misma investigación dentro de su línea.
3. Redactar un título ejecutivo, un párrafo breve y una lista corta de detalles. Conservar cifras, periodos y denominadores; no agregar conclusiones que no estén sustentadas por los reportes.
4. Actualizar los registros y metadatos de `hallazgos_pai.json` siguiendo este formato:

```json
{
  "linea_investigacion": "Cultura Ciudadana",
  "investigacion": "Nombre de la investigación",
  "titulo_hallazgo": "Título breve del aprendizaje principal",
  "texto_hallazgo": "Síntesis ejecutiva del hallazgo.",
  "lista": ["Detalle de soporte", "Otro detalle de soporte"]
}
```

La vista muestra una línea activa mediante dos pestañas de igual ancho y todas sus tarjetas al tiempo. Selecciona inicialmente una línea que tenga información. Si no hay reportes para una línea, muestra «Pendiente de reportes». Las instrucciones también están comentadas al inicio de `ComiteGcc15HallazgosPai.vue`.

## Imágenes y otros recursos

Las rutas siguientes son relativas a la raíz del repositorio:

| Carpeta o recurso                                                                  | Uso                                                                                                                               |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `public/content/2026/comite_gestion_conocimiento_2/images/eventos/`                | Fotografías compartidas por difusión y activaciones; registro en `galeria_eventos.json`.                                          |
| `public/content/2026/comite_gestion_conocimiento_2/images/operaciones_mediciones/` | Carrusel lateral de Analítica. Actualmente `operaciones-01.jpg` a `operaciones-07.jpg`; la lista se genera dentro del componente. |
| `public/content/2026/comite_gestion_conocimiento_2/images/solicitudes_pai_2027/`   | `miniatura_formulario.png` y `codigo_qr_formulario_solicitudes.png`. Actualizar ambos cuando cambie el formulario.                |
| `public/content/divulgacion/datos-a-la-calle/demo/`                                | Fotografías originales de la vista de estrategia, referenciadas desde `datos_a_la_calle.json`.                                    |
| `public/content/dataviz/thumbnails/`                                               | Imágenes originales de productos Dataviz, referenciadas desde `dataviz.json`.                                                     |
| `url_imagen` de `publicaciones.json`                                               | Portadas remotas de los libros; no se copian a una carpeta local de esta presentación.                                            |

### Registrar fotografías de eventos

- Conservar el esquema `33-a.jpg`: los dos primeros dígitos identifican el evento y el cuarto carácter es el consecutivo de la fotografía. Respetar nombre, extensión y mayúsculas reales del archivo.
- Agregar la fila a la hoja Galería y a `galeria_eventos.json`, con un `archivo_id` nuevo y `display: 1`. No renumerar registros existentes.
- Actualizar `cantidad_galeria` en la hoja Eventos y en `eventos.json`. Este campo cuenta las fotografías registradas; la visibilidad efectiva del carrusel depende además de `display`.
- Verificar la relación por `evento_id` y los metadatos del evento. Los registros ocultos pueden conservarse sin mostrarlos.

El orden aleatorio se construye sobre la **lista de fotografías visibles**, no sobre los eventos. Así se evitan diapositivas sin imagen. Un evento sin fotografías visibles no aporta diapositivas y aparece deshabilitado en el selector. Ambos carruseles muestran las categorías `categoria_1` horizontalmente y destacan la correspondiente al evento activo.

## Interacciones y datos que requieren cuidado

| Vista                   | Comportamiento                                                                                                                                                                             |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Quórum                  | Botones Sí/No con tres estados: presente, ausente y sin marcar. Pulsar otra vez el botón activo desmarca. Contadores de presentes y porcentaje sobre los invitados.                        |
| Metodología             | Recorre seis pasos cada **4 segundos**, actualizando diagrama y descripción. Selección manual y opción de reanudar.                                                                        |
| Difusión / Activaciones | Cambio automático cada **3 segundos**, selección aleatoria de fotos, pausa, anterior/siguiente, selector y ampliación. Fotografías verticales con fondo desenfocado y detalle superpuesto. |
| Explorador PAI          | Burbujas por entidad o dirección; tamaño según cantidad y colores por línea. Clic para explorar investigaciones y su detalle.                                                              |
| Operación de Analítica  | Números crecientes y fotografías cada **2 segundos**, sin controles de fotos. KPIs a la izquierda y carrusel con aproximadamente 35 % del ancho a la derecha.                              |
| Contenidos y Dataviz    | Carrusel de imágenes cada **2 segundos**, con título, descripción, tipo y plataforma.                                                                                                      |
| Dato que moviliza       | Video de Drive con controles del reproductor y enlace de respaldo.                                                                                                                         |

La asistencia se almacena en **`sessionStorage`**, con la clave `comite-gcc-2026-sesion-2-asistencia`. Persiste al recargar la misma sesión de pestaña; no se sincroniza con Google Sheets ni con otros dispositivos. El porcentaje es un indicador de asistencia, no un cálculo adicional de reglas de aprobación del comité.

En **Cifras 2026**, el total de **6.627 participaciones de la ciudadanía en 2026 es fijo para este informe** (`participations2026` en `ComiteGcc08DatosCalleCifras.vue`). No debe sustituirse por la suma de respuestas a preguntas. Los demás indicadores se derivan del JSON: pueden existir sumas parciales y preguntas pendientes, y las respuestas no representan personas únicas. La antigua tarjeta independiente de 5.824 participaciones fue retirada.

Los seis indicadores de Analítica se leen de `operacion_mediciones.json`, actualizado desde la columna 2026 de `operacion_mediciones`: 66.205 encuestas, 872.044 asistencias a festivales, 114 instrumentos, 8 operativos de conteo, 24 ejercicios de observación y 516 registros. Los registros ya están confirmados en la fuente. El JSON conserva la URL de origen, la fecha de consulta y las variables originales de la hoja; los valores y notas se actualizan allí. Si se agregan fotos, actualizar también la cantidad o lista de archivos que construye el componente; no se enumeran automáticamente desde el directorio.

Las fechas del formulario de solicitudes son **18 de diciembre de 2026 a 5 de febrero de 2027**. Los criterios principales, secundarios y la preferencia por resolver solicitudes con datos existentes o registros administrativos se editan en `ComiteGcc14Pai2027.vue`.

## Estilo y librerías

- **Vue 3:** componentes, estado reactivo, ciclos de vida y transiciones.
- **Vue Router:** rutas y parámetro de selección de diapositiva.
- **D3.js:** gráficos SVG de burbujas del explorador PAI.
- **Bootstrap / Bootstrap Icons:** recursos globales de estilo e iconos utilizados por la aplicación.
- **Vite:** servidor de desarrollo y compilación. ESLint y Prettier están disponibles para revisión de código y formato.

Los carruseles no utilizan una librería adicional: están implementados con Vue, temporizadores y CSS. Se utilizan también APIs del navegador como `fetch`, `AbortController`, `Intl`, `requestAnimationFrame`, `sessionStorage`, `<dialog>` e `<iframe>`. Las dependencias completas y sus versiones están en `package.json` y `package-lock.json`; otras librerías presentes en la plataforma no implican que sean utilizadas por esta presentación.

El estilo general se define en `ComiteGcc.vue` y los estilos de cada vista. Las variables `--gcc-slide-height`, `--gcc-slide-padding-x`, `--gcc-slide-padding-y`, `--gcc-section-gap` y las de tipografía permiten ajustar el aprovechamiento del área. Datos a la calle tiene además su CSS compartido.

- Fondo crema y texto gris oscuro, con tipografía Nunito Sans.
- Verde de referencia **`#50C878`**, acompañado de tonos más oscuros para texto y contraste.
- Colores de clasificación que deben conservarse: **Sector Cultura `#703CA5`** y **Cultura Ciudadana `#F3B300`**.
- Márgenes verticales contenidos, títulos legibles y desplazamiento vertical permitido. Revisar también imágenes verticales y textos extensos al ajustar la vista para laptop.

## Guía para futuras ediciones

Para modificar contenido, actualizar primero la fuente correspondiente y luego su copia local, conservando los identificadores, tipos de datos y metadatos de consulta. Revisar el resultado desde el navegador: una hoja actualizada no cambia por sí sola esta presentación.

Para agregar una diapositiva:

1. Crear su componente en `secciones/`.
2. Importarlo y registrarlo en el mapa de componentes de `ComiteGcc.vue`.
3. Agregar su identificador, etiqueta y posición en `presentationSections.js`. Para Datos a la calle, conservar el prefijo `datos-calle` que utiliza la agrupación actual.
4. Revisar menú, agenda, flechas y enlaces internos. Si cambia la cantidad de vistas de Datos a la calle, ajustar sus indicadores de posición escritos en los componentes.
5. Limpiar temporizadores y otros recursos al desmontar el componente.

Antes de compartir cambios de implementación, comprobar la carga de JSON e imágenes, ausencia de desplazamiento horizontal, selección de pestañas, filtros y navegación. Usar `npm run build` para verificar la compilación. `npm run lint` ejecuta correcciones sobre el proyecto completo; para una revisión acotada puede utilizarse:

```sh
npx eslint src/views/2026/comite_gestion_conocimiento_2
```

La compilación genera `dist/`; los archivos fuente, JSON e imágenes deben mantenerse en el repositorio para que las siguientes ediciones puedan realizarse desde otro dispositivo.
