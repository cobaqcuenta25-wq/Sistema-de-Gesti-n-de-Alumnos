/* =========================================================
   SGA-COBAQ · Gestión de Reportes y Justificantes (pantalla 8)
   ========================================================= */

(function () {
  if (!UI.iniciar('reportes')) return;

  const $ = id => document.getElementById(id);
  const esc = SGA.escapar;
  const buscar = $('buscarTabla');
  let visibles = [];

  function normalizar(t) {
    return String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  function pintar() {
    const q = normalizar(buscar.value.trim());
    const todos = SGA.listarReportes();
    visibles = todos.filter(r => {
      if (!q) return true;
      const nombre = r.alumno ? SGA.nombreCompleto(r.alumno) : '';
      return r.matricula.includes(q) || normalizar(nombre).includes(q) || normalizar(r.folio).includes(q);
    });

    const tbody = $('cuerpoTabla');
    if (!visibles.length) {
      tbody.innerHTML = `<tr class="vacia"><td colspan="6">No hay reportes ni justificantes que coincidan con "<b>${esc(buscar.value)}</b>".</td></tr>`;
    } else {
      tbody.innerHTML = visibles.map(r => {
        const a = r.alumno;
        const accion = r.categoria === 'disciplinario'
          ? `<a class="accion-link" href="/busqueda?matricula=${r.matricula}&editar=${encodeURIComponent(r.folio)}">Editar</a>`
          : `<button type="button" class="accion-link" data-pdf="${esc(r.folio)}">Ver PDF</button>`;
        return `<tr>
          <td class="folio">${esc(r.folio)}</td>
          <td>${a ? esc(SGA.nombreCompleto(a)) : '—'}</td>
          <td>${a ? `${a.semestre}° Semestre - Grupo ${a.grupo}` : '—'}</td>
          <td>${esc(r.tipo)}</td>
          <td>${esc(r.motivo)}</td>
          <td>${accion}</td>
        </tr>`;
      }).join('');
    }
    $('contador').textContent = `Mostrando ${visibles.length} de ${todos.length} registro(s).`;
  }

  $('cuerpoTabla').addEventListener('click', e => {
    const b = e.target.closest('[data-pdf]');
    if (!b) return;
    const rep = SGA.obtenerReporte(b.dataset.pdf);
    if (rep) DOCS.verReporte(rep);
  });

  buscar.addEventListener('input', pintar);

  function conDatos(fn, formato) {
    if (!visibles.length) { UI.toast('No hay registros para exportar.', 'error'); return; }
    fn(visibles);
    UI.toast(`Se exportaron ${visibles.length} registro(s) a ${formato}.`, 'ok');
  }

  $('btnExcel').addEventListener('click', () => conDatos(DOCS.exportarExcel, 'Excel'));
  $('btnWord').addEventListener('click', () => conDatos(DOCS.exportarWord, 'Word'));
  $('btnPDF').addEventListener('click', () => conDatos(DOCS.exportarPDF, 'PDF'));

  pintar();
})();
