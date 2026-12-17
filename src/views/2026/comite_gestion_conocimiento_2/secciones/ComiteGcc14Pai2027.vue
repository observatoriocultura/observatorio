<script setup>
const imageDirectory =
  import.meta.env.BASE_URL +
  'content/2026/comite_gestion_conocimiento_2/images/solicitudes_pai_2027/'
const formPreview = imageDirectory + 'miniatura_formulario.png'
const formQr = imageDirectory + 'codigo_qr_formulario_solicitudes.png'
</script>

<template>
  <section class="gcc-requests" aria-labelledby="gcc-requests-title">
    <header>
      <p class="gcc-requests__eyebrow">PAI 2027 · Apertura de solicitudes</p>
      <h1 id="gcc-requests-title">Solicitudes de investigación</h1>
    </header>

    <div class="gcc-requests__layout">
      <div class="gcc-requests__information">
        <div>
          <h2>Construyamos el PAI 2027</h2>
          <p class="gcc-requests__intro">
            Comparte las preguntas y necesidades de conocimiento de tu entidad o dependencia para el
            Plan Anual de Investigaciones 2027.
          </p>
        </div>

        <section class="gcc-requests__availability" aria-labelledby="gcc-requests-dates">
          <h3 id="gcc-requests-dates">Disponibilidad del formulario</h3>
          <div class="gcc-requests__dates">
            <div>
              <span>Desde</span>
              <time datetime="2026-12-18"><strong>18</strong> dic <b>2026</b></time>
            </div>
            <div>
              <span>Hasta</span>
              <time datetime="2027-02-05"><strong>5</strong> feb <b>2027</b></time>
            </div>
          </div>
        </section>

        <aside class="gcc-requests__priority" aria-labelledby="gcc-requests-priority">
          <i class="bi bi-database-check" aria-hidden="true"></i>
          <div>
            <p class="gcc-requests__eyebrow">Uno de los criterios de priorización</p>
            <h3 id="gcc-requests-priority">Aprovechar los datos existentes</h3>
            <p>
              Se dará preferencia a las solicitudes que puedan resolverse con
              <strong>datos existentes o registros administrativos</strong>, sin requerir nueva
              recolección de datos ni aplicación de encuestas.
            </p>
          </div>
        </aside>
      </div>

      <div class="gcc-requests__visuals">
        <figure class="gcc-requests__preview">
          <a
            :href="formPreview"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ampliar la imagen del formulario PAI 2027 en otra pestaña"
          >
            <img
              :src="formPreview"
              alt="Vista previa del formulario del Plan Anual de Investigaciones 2027 y sus recomendaciones"
              width="682"
              height="628"
            />
          </a>
          <figcaption>
            Formulario PAI 2027 ·
            <a :href="formPreview" target="_blank" rel="noopener noreferrer"
              >Ampliar imagen <span aria-hidden="true">↗</span></a
            >
          </figcaption>
        </figure>

        <figure class="gcc-requests__qr">
          <img
            :src="formQr"
            alt="Código QR para acceder al formulario de solicitudes de investigación PAI 2027"
            width="426"
            height="420"
          />
          <figcaption>
            <strong>Escanea para acceder</strong>
            <span>Formulario de solicitudes<br />PAI 2027</span>
          </figcaption>
        </figure>
      </div>
    </div>

    <footer class="gcc-requests__footer">
      Dirección Observatorio y Gestión del Conocimiento Cultural
    </footer>
  </section>
</template>

<style scoped>
.gcc-requests {
  display: flex;
  flex-direction: column;
  gap: var(--gcc-section-gap);
  min-height: var(--gcc-slide-height);
  padding: var(--gcc-slide-padding-y) var(--gcc-slide-padding-x);
}
.gcc-requests__eyebrow {
  margin: 0 0 0.4rem;
  color: var(--gcc-green-dark);
  font-size: 0.75rem;
  font-weight: 900;
}
h1 {
  margin: 0;
  font-size: var(--gcc-title-size);
  line-height: 1.1;
  font-weight: 1000;
  letter-spacing: -0.03em;
}
.gcc-requests__layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: center;
  gap: clamp(1.5rem, 3.5cqw, 3.5rem);
  flex: 1;
}
.gcc-requests__information {
  display: grid;
  gap: clamp(1rem, 3svh, 1.75rem);
  min-width: 0;
}
h2 {
  margin: 0 0 0.5rem;
  font-size: clamp(1.25rem, 1.8cqw, 1.75rem);
  font-weight: 1000;
  line-height: 1.15;
}
.gcc-requests__intro {
  margin: 0;
  font-size: 0.9375rem;
  line-height: 1.5;
  color: #5a5855;
}
h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 900;
  line-height: 1.3;
}
.gcc-requests__availability > h3 {
  margin-bottom: 0.75rem;
  font-size: 0.8125rem;
}
.gcc-requests__dates {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}
.gcc-requests__dates > div {
  padding-left: 0.875rem;
  border-left: 2px solid var(--gcc-green);
}
.gcc-requests__dates span {
  display: block;
  font-size: 0.75rem;
  color: #64615e;
}
.gcc-requests__dates time {
  display: block;
  color: var(--gcc-green-dark);
  font-size: 1.125rem;
  font-weight: 800;
  white-space: nowrap;
}
.gcc-requests__dates strong {
  font-size: clamp(2rem, 3.2cqw, 2.75rem);
  font-weight: 1000;
  line-height: 1.2;
}
.gcc-requests__dates b {
  font-size: 0.875rem;
}
.gcc-requests__priority {
  display: flex;
  gap: 0.75rem;
  padding: 1.125rem;
  background: rgb(var(--gcc-green-rgb) / 6%);
  border: 1px solid rgb(var(--gcc-green-dark-rgb) / 20%);
  border-radius: 0.625rem;
}
.gcc-requests__priority > i {
  color: var(--gcc-green-dark);
  font-size: 1.5rem;
}
.gcc-requests__priority h3 {
  margin-bottom: 0.5rem;
}
.gcc-requests__priority p:last-child {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.5;
}
.gcc-requests__visuals {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
  align-items: center;
  gap: clamp(0.75rem, 1.5cqw, 1.5rem);
  min-width: 0;
}
figure {
  margin: 0;
  min-width: 0;
}
figure img {
  display: block;
  width: 100%;
  height: auto;
}
.gcc-requests__preview img {
  border-radius: 0.5rem;
  border: 1px solid rgb(67 67 66 / 12%);
}
.gcc-requests__preview figcaption {
  margin-top: 0.75rem;
  font-size: 0.6875rem;
  color: #64615e;
  line-height: 1.5;
}
.gcc-requests__qr img {
  padding: 0.5rem;
  background: white;
  border-radius: 0.5rem;
}
.gcc-requests__qr figcaption {
  display: grid;
  gap: 0.375rem;
  margin-top: 0.875rem;
  text-align: center;
}
.gcc-requests__qr strong {
  color: var(--gcc-green-dark);
  font-size: 0.875rem;
  font-weight: 900;
}
.gcc-requests__qr span {
  font-size: 0.75rem;
  color: #64615e;
  line-height: 1.4;
}
a {
  color: var(--gcc-green-dark);
  font-weight: 800;
  text-underline-offset: 3px;
}
a:focus-visible {
  outline: 2px solid var(--gcc-green-dark);
  outline-offset: 4px;
}
.gcc-requests__footer {
  padding-top: 0.75rem;
  border-top: 1px solid rgb(67 67 66 / 12%);
  color: #64615e;
  font-size: 0.6875rem;
}
@container (max-width: 900px) {
  .gcc-requests__layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.75rem;
  }
  .gcc-requests__visuals {
    width: 100%;
    max-width: 34rem;
    justify-self: center;
  }
}
@container (max-width: 500px) {
  .gcc-requests__visuals {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.5rem;
  }
  .gcc-requests__qr {
    width: min(100%, 15rem);
    justify-self: center;
  }
}
</style>
