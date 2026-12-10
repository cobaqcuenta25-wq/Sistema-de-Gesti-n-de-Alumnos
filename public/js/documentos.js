/* =========================================================
   SGA-COBAQ · Documentos imprimibles y exportaciones
   - Vista previa PDF: abre el documento oficial en una pestaña nueva;
     el botón "Descargar PDF" usa "Guardar como PDF" del navegador.
   - Exportar a Excel (.xls) y Word (.doc) sin librerías externas.
   ========================================================= */

const DOCS = (() => {
  const esc = t => SGA.escapar(t);
  const logo = () => location.origin + '/img/logo-cobaq-azul.png';

  const ESTILO_DOC = `
    *{box-sizing:border-box}
    body{margin:0;background:#e9eef4;font-family:'Open Sans',Arial,sans-serif;color:#111}
    .barra{position:sticky;top:0;background:#1d3155;color:#fff;display:flex;align-items:center;gap:12px;padding:10px 18px;font-size:14px;z-index:2}
    .barra b{flex:1}
    .barra button{border:none;border-radius:6px;padding:8px 14px;font-weight:700;cursor:pointer;font-size:13px}
    .barra .pdf{background:#109fe3;color:#fff}
    .barra .cerrar{background:#ffffff22;color:#fff}
    .hoja{width:216mm;min-height:279mm;margin:18px auto;background:#fff;padding:18mm 20mm;box-shadow:0 4px 18px rgba(0,0,0,.15);position:relative;overflow:hidden}
    .cab{display:flex;align-items:center;gap:16px;border-bottom:3px solid #1d3155;padding-bottom:10px}
    .cab img{height:78px}
    .cab .inst{flex:1}
    .cab h1{font-family:Bitter,Georgia,serif;font-size:17px;margin:0;color:#1d3155;letter-spacing:.02em}
    .cab p{margin:2px 0 0;font-size:12px;color:#334155}
    .folio{text-align:right;font-size:12px;color:#334155}
    .folio b{display:block;font-size:15px;color:#b91c1c}
    h2{text-align:center;font-family:Bitter,Georgia,serif;font-size:18px;margin:22px 0 4px;color:#1d3155}
    h2.rojo{color:#b91c1c}
    .lugar{text-align:right;font-size:13px;margin:14px 0 18px}
    p.txt{font-size:13.5px;line-height:1.75;text-align:justify;margin:0 0 12px}
    .datos{width:100%;border-collapse:collapse;margin:8px 0 16px;font-size:12.5px}
    .datos td{border:1px solid #cbd5e1;padding:6px 8px;vertical-align:top}
    .datos td:first-child{background:#f1f5f9;font-weight:700;width:34%;color:#1d3155}
    .faltas{columns:2;font-size:12.5px;line-height:1.8;border:1px solid #cbd5e1;padding:8px 12px;margin:6px 0 16px}
    .faltas .si{color:#b91c1c;font-weight:700}
    .estatuto{font-size:12px;line-height:1.6;text-align:justify;border:1px solid #cbd5e1;background:#f8fafc;padding:10px 12px;margin:14px 0}
    .firmas{display:flex;justify-content:space-around;gap:30px;margin-top:70px;text-align:center;font-size:12.5px}
    .firmas div{flex:1;border-top:1.5px solid #111;padding-top:6px}
    .firmas small{display:block;color:#475569}
    .sello{position:absolute;right:26mm;bottom:40mm;border:3px solid #43b02a;color:#43b02a;font-weight:800;padding:6px 12px;transform:rotate(-12deg);border-radius:6px;font-size:14px;opacity:.85}
    .marca{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:90px;font-weight:800;color:rgba(185,28,28,.07);transform:rotate(-30deg);pointer-events:none}
    table.lista{width:100%;border-collapse:collapse;font-size:11.5px;margin-top:14px}
    table.lista th{background:#109fe3;color:#fff;text-align:left;padding:7px}
    table.lista td{border:1px solid #e2e8f0;padding:7px;color:#334155}
    table.lista tr:nth-child(even) td{background:#f8fafc}
    .pie{position:absolute;bottom:10mm;left:20mm;right:20mm;font-size:10px;color:#64748b;border-top:1px solid #e2e8f0;padding-top:4px;display:flex;justify-content:space-between}
    @media print{
      body{background:#fff}
      .barra{display:none}
      .hoja{margin:0;box-shadow:none;width:auto;min-height:auto;padding:12mm 16mm}
      @page{size:letter;margin:8mm}
    }`;

  function cabecera(titulo, folio) {
    return `
      <div class="cab">
        <img src="${logo()}" alt="COBAQ">
        <div class="inst">
          <h1>COLEGIO DE BACHILLERES DEL ESTADO DE QUERÉTARO</h1>
          <p>Plantel 10 "San Juan del Río" · Sistema de Gestión Académica</p>
          <p>${esc(titulo)}</p>
        </div>
        ${folio === false ? '' : `<div class="folio">Folio<b>${folio ? esc(folio) : 'SIN FOLIO'}</b></div>`}
      </div>`;
  }

  function pie() {
    const s = SGA.sesionActual();
    return `<div class="pie"><span>Generado por: ${esc(s ? s.nombre : '')}</span><span>${new Date().toLocaleString('es-MX')}</span></div>`;
  }

  function abrir(titulo, cuerpo, autoImprimir) {
    const w = window.open('', '_blank');
    if (!w) {
      if (window.UI) UI.toast('Tu navegador bloqueó la ventana emergente. Permite las ventanas emergentes para este sitio.', 'error');
      return;
    }
    w.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>${esc(titulo)}</title>
      <link href="https://fonts.googleapis.com/css2?family=Bitter:wght@700&family=Open+Sans:wght@400;700;800&display=swap" rel="stylesheet">
      <style>${ESTILO_DOC}</style></head><body>
      <div class="barra"><b>${esc(titulo)}</b>
        <button class="pdf" onclick="window.print()">⬇ Descargar / Imprimir PDF</button>
        <button class="cerrar" onclick="window.close()">Cerrar</button></div>
      ${cuerpo}
      ${autoImprimir ? '<script>window.addEventListener("load",function(){setTimeout(function(){window.print()},400)});<\/script>' : ''}
      </body></html>`);
    w.document.close();
  }

  /* ---------- Justificante ---------- */
  function justificante(alumno, d, folio) {
    const borrador = !folio;
    const nombre = `${alumno.nombres} ${alumno.apellidos}`.toLocaleUpperCase('es-MX');
    const periodo = d.del === d.al || !d.al
      ? `el día ${SGA.fechaLarga(d.del)}`
      : `del ${SGA.fechaLarga(d.del)} al ${SGA.fechaLarga(d.al)}`;
    const cuerpo = `
      <div class="hoja">
        ${borrador ? '<div class="marca">VISTA PREVIA</div>' : ''}
        ${cabecera('Departamento de Orientación Educativa', folio)}
        <h2>JUSTIFICANTE ESCOLAR</h2>
        <div class="lugar">San Juan del Río, Qro., a ${SGA.fechaLarga(d.fechaEmision) || '____________'}</div>
        <p class="txt"><b>A LOS PROFESORES DEL GRUPO:</b><br>${esc(d.profesores) || '________________________'}</p>
        <p class="txt">Por medio del presente se justifica la inasistencia del (la) alumno(a) <b>${esc(nombre)}</b>,
          con matrícula <b>${esc(alumno.matricula)}</b>, inscrito(a) en el <b>${alumno.semestre}° semestre, grupo ${esc(SGA.grupoTurno(alumno))} (${esc(alumno.turno)})</b>,
          ${periodo || '____________'}, en el horario <b>${esc(d.horario) || '________'}</b>.</p>
        <table class="datos">
          <tr><td>Tipo de justificante</td><td>Justificante ${esc(d.tipoJustificante)}</td></tr>
          <tr><td>Motivos de la inasistencia</td><td>${esc(d.motivos) || '—'}</td></tr>
          <tr><td>Tutor registrado</td><td>${esc(alumno.tutor)} (Tel: ${esc(alumno.telTutor)})</td></tr>
        </table>
        <div class="estatuto"><b>Estatuto Académico:</b> Lo anterior para que no le sean acumuladas las faltas, según lo dispuesto en el Estatuto Académico de Inscripciones, Reinscripciones y Evaluación del Sistema Escolar. El estudiante deberá entregar los trabajos y tareas correspondientes y presentar el examen que hiciera falta.</div>
        <div class="firmas">
          <div>${esc(d.tutor) || '&nbsp;'}<small>Nombre del Responsable / Tutor</small></div>
          <div>${esc(d.atentamente) || '&nbsp;'}<small>ATENTAMENTE</small></div>
        </div>
        ${borrador ? '' : '<div class="sello">✓ AUTORIZADO</div>'}
        ${pie()}
      </div>`;
    abrir(`Justificante ${folio || '(vista previa)'} - ${nombre}`, cuerpo);
  }

  /* ---------- Reporte disciplinario ---------- */
  function sancion(alumno, d, folio) {
    const borrador = !folio;
    const sel = (d.faltas || []).map(Number);
    const lista = Object.entries(SGA.FALTAS).map(([n, t]) => {
      const si = sel.includes(Number(n));
      return `<div class="${si ? 'si' : ''}">[${si ? 'X' : '&nbsp;&nbsp;'}] ${n}. ${esc(t)}</div>`;
    }).join('');
    const cuerpo = `
      <div class="hoja">
        ${borrador ? '<div class="marca">VISTA PREVIA</div>' : ''}
        ${cabecera('Prefectura y Disciplina Escolar', folio)}
        <h2 class="rojo">REPORTE DE SANCIÓN DISCIPLINARIA</h2>
        <div class="lugar">San Juan del Río, Qro., a ${SGA.fechaLarga(d.fecha) || '____________'}</div>
        <p class="txt">Con base en el Reglamento General de Disciplina Escolar del Colegio de Bachilleres del Estado de Querétaro,
          de acuerdo a los Artículos 24 y 29 y una vez habiendo escuchado al o a los involucrados se sanciona de la siguiente manera al
          estudiante <b>${esc(d.estudiante) || '________________'}</b> del grupo <b>${esc(d.grupo) || '______'}</b>
          (matrícula ${esc(alumno.matricula)}).</p>
        <p class="txt"><b>Catálogo de faltas cometidas (Arts. 24 y 29):</b></p>
        <div class="faltas">${lista}</div>
        <table class="datos">
          <tr><td>Sanción aplicada</td><td>${esc(d.sancion) || '—'}</td></tr>
          <tr><td>Reportado por</td><td>${esc(d.reportadoPor) || '—'}</td></tr>
          <tr><td>Observaciones</td><td>${esc(d.observaciones) || '—'}</td></tr>
          <tr><td>Compromiso del estudiante</td><td>${esc(d.compromiso) || '—'}</td></tr>
          <tr><td>Tutor notificado</td><td>${esc(alumno.tutor)} (Tel: ${esc(alumno.telTutor)})</td></tr>
        </table>
        <div class="firmas">
          <div>${esc(d.estudiante) || '&nbsp;'}<small>Firma del estudiante</small></div>
          <div>${esc(d.responsable) || '&nbsp;'}<small>Nombre y firma del Responsable del alumno</small></div>
          <div>${esc(d.reportadoPor) || '&nbsp;'}<small>Reportado por</small></div>
        </div>
        ${pie()}
      </div>`;
    abrir(`Reporte disciplinario ${folio || '(vista previa)'}`, cuerpo);
  }

  function verReporte(rep) {
    const alumno = SGA.buscarAlumno(rep.matricula);
    if (!alumno) return;
    if (rep.categoria === 'justificante') justificante(alumno, rep.datos, rep.folio);
    else sancion(alumno, rep.datos, rep.folio);
  }

  /* ---------- Exportaciones de la tabla ---------- */
  function filasTabla(reportes) {
    return reportes.map(r => ({
      folio: r.folio,
      alumno: r.alumno ? SGA.nombreCompleto(r.alumno) : '',
      matricula: r.matricula,
      semgrupo: r.alumno ? `${r.alumno.semestre}° Semestre - Grupo ${r.alumno.grupo}` : '',
      tipo: r.tipo,
      motivo: r.motivo,
      fecha: SGA.fechaLarga(r.fechaRegistro)
    }));
  }

  function tablaHTML(reportes, estiloTabla) {
    const filas = filasTabla(reportes);
    return `<table ${estiloTabla || 'class="lista"'}>
      <thead><tr><th>Folio</th><th>Alumno</th><th>Matrícula</th><th>Semestre/Grupo</th><th>Tipo de Trámite</th><th>Motivo / Asignatura</th><th>Fecha</th></tr></thead>
      <tbody>${filas.map(f => `<tr><td><b>${esc(f.folio)}</b></td><td>${esc(f.alumno)}</td><td style="mso-number-format:'\\@'">${esc(f.matricula)}</td><td>${esc(f.semgrupo)}</td><td>${esc(f.tipo)}</td><td>${esc(f.motivo)}</td><td>${esc(f.fecha)}</td></tr>`).join('')}</tbody>
    </table>`;
  }

  function descargar(contenido, nombre, tipo) {
    const blob = new Blob(['\ufeff', contenido], { type: tipo });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function fechaArchivo() { return SGA.hoyISO(); }

  function exportarExcel(reportes) {
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Reportes</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
      <style>th{background:#109fe3;color:#fff;font-weight:bold;border:1px solid #9cc}td{border:1px solid #ddd}</style></head>
      <body><h3>SGA-COBAQ · Plantel 10 San Juan del Río · Reportes y Justificantes (${fechaArchivo()})</h3>${tablaHTML(reportes, 'border="1"')}</body></html>`;
    descargar(html, `Reportes_SGA_COBAQ_${fechaArchivo()}.xls`, 'application/vnd.ms-excel');
  }

  function exportarWord(reportes) {
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8"><title>Reportes SGA-COBAQ</title>
      <!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml><![endif]-->
      <style>@page Section1{size:11in 8.5in;mso-page-orientation:landscape;margin:1.5cm}div.Section1{page:Section1}
      body{font-family:Calibri,Arial}h1{color:#1d3155;font-size:18pt}th{background:#109fe3;color:#fff;padding:5px;font-size:10pt}td{border:1px solid #ccc;padding:5px;font-size:10pt}table{border-collapse:collapse;width:100%}</style></head>
      <body><div class="Section1"><h1>Colegio de Bachilleres del Estado de Querétaro</h1>
      <p><b>Plantel 10 "San Juan del Río"</b> · Gestión de Reportes y Justificantes · ${SGA.fechaLarga(fechaArchivo())}</p>
      ${tablaHTML(reportes, 'border="1"')}<p>Total de registros: ${reportes.length}</p></div></body></html>`;
    descargar(html, `Reportes_SGA_COBAQ_${fechaArchivo()}.doc`, 'application/msword');
  }

  function exportarPDF(reportes) {
    const cuerpo = `<div class="hoja" style="width:279mm;min-height:216mm">
      ${cabecera('Gestión de Reportes y Justificantes', false)}
      <h2>RELACIÓN DE REPORTES Y JUSTIFICANTES</h2>
      ${tablaHTML(reportes)}
      <p style="font-size:12px;margin-top:10px">Total de registros: <b>${reportes.length}</b></p>
      ${pie()}
    </div><style>@media print{@page{size:letter landscape}}</style>`;
    abrir('Reportes y Justificantes - SGA-COBAQ', cuerpo, true);
  }

  return { justificante, sancion, verReporte, exportarExcel, exportarWord, exportarPDF };
})();
