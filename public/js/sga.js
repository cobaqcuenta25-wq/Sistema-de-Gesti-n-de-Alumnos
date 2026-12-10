const SGA = (() => {
  const CAT = {"FALTAS":{"1":"Impuntualidad","2":"No portar completo el uniforme","3":"Piercing, corte/tintes extravagantes","4":"No entrar a clases","5":"Jugar baraja o juegos de azar","6":"Fumar dentro o fuera del plantel","7":"Grafiti y/o daños a instalaciones","17":"Riña dentro/fuera del plantel","18":"Plagio de trabajos","19":"Falsificación de firmas/sellos","20":"Indisciplina en Honores","21":"Uso indebido de balones/utensilios","22":"Revuelta en horas clase / pasillos","23":"Ingresar por lugares no permitidos"},"PROFESORES_POR_SEMESTRE":{"1":"Mtra. Elena Paredes (Matemáticas I), Mtro. Raúl Villa (Química I), Mtra. Karla Nieto (Inglés I)","2":"Mtro. Óscar Herrera (Matemáticas II), Mtra. Diana Solís (Química II), Mtro. Iván Ponce (Inglés II)","3":"Mtra. Laura Ríos (Matemáticas III), Mtro. Jorge Ibarra (Física I), Mtra. Sofía Luna (Inglés III)","4":"Mtra. Laura Ríos (Matemáticas IV), Mtro. Jorge Ibarra (Física II), Mtra. Sofía Luna (Inglés IV)","5":"Mtro. Arturo Medina (Cálculo Diferencial), Mtra. Paola Rangel (Biología), Mtro. Hugo Lara (Ética)","6":"Mtro. Arturo Medina (Cálculo Integral), Mtra. Paola Rangel (Ecología), Mtro. Hugo Lara (Filosofía)"}};
  const D = window.SGA_DATA;

  const enviar = (url, metodo, cuerpo) => fetch(url, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo || {})
  }).then((r) => {
    if (!r.ok) throw new Error('Error ' + r.status);
    return r.json();
  });

  const db = () => D;
  const sesionActual = () => D.sesion;
  const buscarAlumno = (m) => D.alumnos.find((a) => a.matricula === String(m).trim());
  const nombreCompleto = (a) => `${a.apellidos}, ${a.nombres}`;
  const nombreMayus = (a) => nombreCompleto(a).toLocaleUpperCase('es-MX');
  const grupoTurno = (a) => `${a.grupo}-${a.turno.charAt(0)}`;

  function historial(matricula) {
    const r = D.reportes.filter((x) => x.matricula === matricula);
    return {
      justificantes: r.filter((x) => x.categoria === 'justificante').length,
      reportes: r.filter((x) => x.categoria === 'disciplinario').length
    };
  }

  const obtenerReporte = (folio) => D.reportes.find((r) => r.folio === folio);
  const listarReportes = () => D.reportes
    .map((r) => ({ ...r, alumno: buscarAlumno(r.matricula) }))
    .sort((a, b) => a.folio.localeCompare(b.folio));

  async function agregarReporte(rep) {
    const r = await enviar('/api/reportes', 'POST', rep);
    D.reportes.push(r);
    return r;
  }

  async function actualizarReporte(folio, cambios) {
    const r = await enviar('/api/reportes/' + encodeURIComponent(folio), 'PUT', cambios);
    const i = D.reportes.findIndex((x) => x.folio === folio);
    if (i > -1) D.reportes[i] = r;
    return r;
  }

  const notificaciones = () => D.notificaciones;

  function agregarNotificacion(texto) {
    D.notificaciones.unshift({ id: Date.now(), texto, fecha: new Date().toISOString(), leida: false });
    enviar('/api/notificaciones', 'POST', { texto }).catch(() => {});
  }

  function marcarLeidas() {
    D.notificaciones.forEach((n) => { n.leida = true; });
    enviar('/api/notificaciones/leidas', 'POST').catch(() => {});
  }

  function hoyISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function fechaLarga(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  const escapar = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  return {
    FALTAS: CAT.FALTAS, PROFESORES_POR_SEMESTRE: CAT.PROFESORES_POR_SEMESTRE,
    db, sesionActual, buscarAlumno, nombreCompleto, nombreMayus, grupoTurno, historial,
    obtenerReporte, listarReportes, agregarReporte, actualizarReporte,
    notificaciones, agregarNotificacion, marcarLeidas, hoyISO, fechaLarga, escapar
  };
})();
