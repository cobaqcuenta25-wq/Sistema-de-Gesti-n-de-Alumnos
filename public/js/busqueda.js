/* =========================================================
   SGA-COBAQ · Centro de búsqueda (pantalla 5)
   con las ventanas de Justificante (6) y Sanción (7)
   ========================================================= */

(function () {
  const sesion = UI.iniciar('busqueda');
  if (!sesion) return;

  const $ = id => document.getElementById(id);
  const ULTIMA_KEY = 'sga_cobaq_ultima_matricula';
  let alumno = null;
  let folioEditando = null; // cuando se edita un reporte existente

  const AVATAR_ALUMNO = `<svg viewBox="0 0 113 128"><circle cx="56.5" cy="29" r="29" fill="#003a70"/><path d="M0 128v-6c0-31 25-56 56.5-56S113 91 113 122v6z" fill="#003a70"/></svg>`;

  /* ---------- Lista de matrículas para autocompletar ---------- */
  $('listaMatriculas').innerHTML = SGA.db().alumnos
    .map(a => `<option value="${a.matricula}">${SGA.escapar(SGA.nombreCompleto(a))}</option>`).join('');

  const inputMat = $('inputMatricula');
  inputMat.addEventListener('input', () => { inputMat.value = inputMat.value.replace(/\D/g, ''); });

  /* ---------- Buscar ---------- */
  function buscar(matricula, silencioso) {
    const m = String(matricula || '').trim();
    if (!/^\d{9}$/.test(m)) {
      if (!silencioso) UI.toast('La matrícula debe tener 9 dígitos (ejemplo: 202401042).', 'error');
      inputMat.focus();
      return;
    }
    alumno = SGA.buscarAlumno(m);
    if (alumno) {
      localStorage.setItem(ULTIMA_KEY, m);
      history.replaceState(null, '', `/busqueda?matricula=${m}`);
    }
    pintarFicha(m);
  }

  function pintarFicha(m) {
    const ficha = $('ficha');
    const habilitar = !!alumno && alumno.estatus !== 'Baja Temporal';
    $('btnAbrirJustificante').disabled = !habilitar;
    $('btnAbrirSancion').disabled = !habilitar;

    if (!alumno) {
      ficha.className = 'ficha ficha--vacia';
      ficha.innerHTML = m
        ? `No se encontró ningún alumno con la matrícula <b>&nbsp;${SGA.escapar(m)}&nbsp;</b> en el Plantel 10.`
        : 'Escribe una matrícula y presiona la lupa para consultar al alumno.';
      return;
    }

    const h = SGA.historial(alumno.matricula);
    const estatus = {
      'Regular': ['Alumno Regular (Activo)', ''],
      'Irregular': ['Alumno Irregular (Activo)', 'ficha__estatus--irregular'],
      'Baja Temporal': ['Baja Temporal (Inactivo)', 'ficha__estatus--baja']
    }[alumno.estatus] || [alumno.estatus, ''];

    ficha.className = 'ficha';
    ficha.innerHTML = `
      <div class="ficha__avatar">${AVATAR_ALUMNO}</div>
      <div class="ficha__datos">
        <h2 class="ficha__nombre">${SGA.escapar(SGA.nombreMayus(alumno))}</h2>
        <p class="ficha__linea">Matrícula: ${alumno.matricula} | Plantel: ${SGA.escapar(alumno.plantel)} | Semestre/Grupo: ${alumno.semestre}° - ${SGA.grupoTurno(alumno)} (${alumno.turno})</p>
        <p class="ficha__linea">Tutor Registrado: ${SGA.escapar(alumno.tutor)} (Tel: ${alumno.telTutor}) | Historial Periodo: ${h.justificantes} Justificante${h.justificantes === 1 ? '' : 's'} | ${h.reportes} Reporte${h.reportes === 1 ? '' : 's'}</p>
      </div>
      <span class="ficha__estatus ${estatus[1]}">${estatus[0]}</span>`;

    if (alumno.estatus === 'Baja Temporal') {
      UI.toast('El alumno está dado de baja temporal: no se pueden emitir justificantes ni reportes.', 'info');
    }
  }

  $('formBuscar').addEventListener('submit', e => { e.preventDefault(); buscar(inputMat.value); });

  /* ---------- Ventanas emergentes ---------- */
  const velo = $('velo');
  let modalAbierto = null;

  function abrirModal(modal) {
    modalAbierto = modal;
    velo.classList.remove('oculto');
    modal.classList.remove('oculto');
    requestAnimationFrame(() => { velo.classList.add('visible'); modal.classList.add('visible'); });
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      const vacio = [...modal.querySelectorAll('input:not([type=checkbox]), textarea')].find(i => !i.value);
      if (vacio) vacio.focus({ preventScroll: true });
    }, 220);
  }

  function cerrarModal() {
    if (!modalAbierto) return;
    const m = modalAbierto;
    m.classList.remove('visible');
    velo.classList.remove('visible');
    setTimeout(() => { m.classList.add('oculto'); velo.classList.add('oculto'); }, 200);
    document.body.style.overflow = '';
    modalAbierto = null;
    folioEditando = null;
    m.querySelectorAll('.invalido').forEach(el => el.classList.remove('invalido'));
  }

  document.querySelectorAll('[data-cerrar]').forEach(b => b.addEventListener('click', cerrarModal));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarModal(); });

  function textoVinculo() {
    return `${alumno.matricula} - ${SGA.nombreMayus(alumno)} (Grupo ${SGA.grupoTurno(alumno)})`;
  }

  function validar(campos) {
    let ok = true;
    campos.forEach(([el, condicion]) => {
      const malo = !condicion;
      el.classList.toggle('invalido', malo);
      if (malo) ok = false;
    });
    if (!ok) {
      const primero = campos.find(([, c]) => !c)[0];
      (primero.querySelector ? (primero.querySelector('input') || primero) : primero).focus?.();
    }
    return ok;
  }

  // Quita el borde rojo al corregir
  document.querySelectorAll('.modal').forEach(m => m.addEventListener('input', e => {
    e.target.classList.remove('invalido');
    const cont = e.target.closest('.periodo, .catalogo');
    if (cont) cont.classList.remove('invalido');
  }));

  /* =====================================================
     6 · JUSTIFICANTE
     ===================================================== */
  const J = {
    profesores: $('jProfesores'), fecha: $('jFecha'), del: $('jDel'), al: $('jAl'),
    horario: $('jHorario'), tipo: $('jTipo'), motivos: $('jMotivos'),
    tutor: $('jTutor'), atentamente: $('jAtentamente')
  };

  function abrirJustificante() {
    if (!alumno) return;
    const modal = $('modalJustificante');
    modal.reset();
    modal.querySelector('.txtVinculo').textContent = textoVinculo();
    J.profesores.value = SGA.PROFESORES_POR_SEMESTRE[alumno.semestre] || '';
    J.fecha.value = SGA.hoyISO();
    J.horario.value = alumno.turno === 'Matutino' ? 'Matutino 7:00 a 13:00 h' : 'Vespertino 13:00 a 19:00 h';
    J.tutor.value = alumno.tutor;
    J.atentamente.value = sesion.nombre;
    abrirModal(modal);
  }

  function datosJustificante() {
    return {
      profesores: J.profesores.value.trim(), fechaEmision: J.fecha.value,
      del: J.del.value, al: J.al.value || J.del.value, horario: J.horario.value.trim(),
      tipoJustificante: J.tipo.value, motivos: J.motivos.value.trim(),
      tutor: J.tutor.value.trim(), atentamente: J.atentamente.value.trim()
    };
  }

  function validarJustificante(d) {
    const periodoOk = !!J.del.value && (!J.al.value || J.al.value >= J.del.value);
    const ok = validar([
      [J.profesores, d.profesores], [J.fecha, d.fechaEmision], [$('jPeriodo'), periodoOk],
      [J.horario, d.horario], [J.motivos, d.motivos.length >= 5],
      [J.tutor, d.tutor], [J.atentamente, d.atentamente]
    ]);
    if (!ok) {
      if (J.del.value && J.al.value && J.al.value < J.del.value) UI.toast('La fecha "Al" no puede ser anterior a la fecha "Del".', 'error');
      else UI.toast('Completa los campos marcados en rojo.', 'error');
    }
    return ok;
  }

  $('btnAbrirJustificante').addEventListener('click', abrirJustificante);

  $('jPrevia').addEventListener('click', () => {
    DOCS.justificante(alumno, datosJustificante(), null);
  });

  $('modalJustificante').addEventListener('submit', async e => {
    e.preventDefault();
    const d = datosJustificante();
    if (!validarJustificante(d)) return;
    const rep = await SGA.agregarReporte({
      categoria: 'justificante',
      matricula: alumno.matricula,
      tipo: `Justificante ${d.tipoJustificante}`,
      motivo: d.motivos.length > 60 ? d.motivos.slice(0, 57) + '...' : d.motivos,
      datos: d
    });
    SGA.agregarNotificacion(`Se autorizó el justificante ${rep.folio} para ${SGA.nombreCompleto(alumno)} (${SGA.grupoTurno(alumno)}).`);
    UI.actualizarCampana();
    cerrarModal();
    pintarFicha(alumno.matricula);
    UI.toast(`✓ Justificante <b>${rep.folio}</b> guardado y autorizado.`, 'ok', {
      texto: 'Ver PDF', fn: () => DOCS.verReporte(rep)
    });
  });

  /* =====================================================
     7 · SANCIÓN DISCIPLINARIA
     ===================================================== */
  const S = {
    fecha: $('sFecha'), estudiante: $('sEstudiante'), grupo: $('sGrupo'),
    sancion: $('sSancion'), reportado: $('sReportado'), observaciones: $('sObservaciones'),
    compromiso: $('sCompromiso'), responsable: $('sResponsable')
  };

  // Catálogo de faltas
  const numeros = Object.keys(SGA.FALTAS).map(Number);
  const filaFalta = n => `<label class="falta"><input type="checkbox" name="falta" value="${n}"><span class="casilla"></span><span class="txt">${n}. ${SGA.FALTAS[n]}</span></label>`;
  $('colFaltas1').innerHTML = numeros.filter(n => n <= 16).map(filaFalta).join('');
  $('colFaltas2').innerHTML = numeros.filter(n => n > 16).map(filaFalta).join('');
  const checks = () => [...document.querySelectorAll('input[name=falta]')];

  function abrirSancion(reporte) {
    if (!alumno) return;
    const modal = $('modalSancion');
    modal.reset();
    modal.querySelector('.txtVinculo').textContent = textoVinculo();
    if (reporte) {
      const d = reporte.datos;
      folioEditando = reporte.folio;
      $('tituloSancionTxt').textContent = `EDITAR REPORTE ${reporte.folio} - PLANTEL 10`;
      $('sRegistrar').innerHTML = '💾 Guardar Cambios del Reporte';
      S.fecha.value = d.fecha; S.estudiante.value = d.estudiante; S.grupo.value = d.grupo;
      S.sancion.value = d.sancion; S.reportado.value = d.reportadoPor;
      S.observaciones.value = d.observaciones || ''; S.compromiso.value = d.compromiso || '';
      S.responsable.value = d.responsable || '';
      checks().forEach(c => { c.checked = (d.faltas || []).map(Number).includes(Number(c.value)); });
    } else {
      folioEditando = null;
      $('tituloSancionTxt').textContent = 'REGISTRO DE REPORTE DE SANCIÓN DISCIPLINARIA - PLANTEL 10';
      $('sRegistrar').innerHTML = '🚨 Registrar Sanción y Notificar Tutor';
      S.fecha.value = SGA.hoyISO();
      S.estudiante.value = SGA.nombreCompleto(alumno);
      S.grupo.value = SGA.grupoTurno(alumno);
      S.reportado.value = sesion.nombre;
      S.responsable.value = alumno.tutor;
    }
    abrirModal(modal);
    // conservar folio después del reset de abrirModal
    if (reporte) folioEditando = reporte.folio;
  }

  function datosSancion() {
    return {
      fecha: S.fecha.value, estudiante: S.estudiante.value.trim(), grupo: S.grupo.value.trim(),
      faltas: checks().filter(c => c.checked).map(c => Number(c.value)),
      sancion: S.sancion.value.trim(), reportadoPor: S.reportado.value.trim(),
      observaciones: S.observaciones.value.trim(), compromiso: S.compromiso.value.trim(),
      responsable: S.responsable.value.trim()
    };
  }

  $('btnAbrirSancion').addEventListener('click', () => abrirSancion(null));
  $('sPrevia').addEventListener('click', () => DOCS.sancion(alumno, datosSancion(), folioEditando));

  $('catalogoFaltas').addEventListener('change', () => $('catalogoFaltas').classList.remove('invalido'));

  $('modalSancion').addEventListener('submit', async e => {
    e.preventDefault();
    const d = datosSancion();
    const ok = validar([
      [S.fecha, d.fecha], [S.estudiante, d.estudiante], [S.grupo, d.grupo],
      [$('catalogoFaltas'), d.faltas.length > 0], [S.sancion, d.sancion], [S.reportado, d.reportadoPor]
    ]);
    if (!ok) {
      UI.toast(d.faltas.length ? 'Completa los campos marcados en rojo.' : 'Selecciona al menos una falta del catálogo.', 'error');
      return;
    }
    const motivo = d.observaciones || d.faltas.map(n => SGA.FALTAS[n]).join(', ');
    const resumen = motivo.length > 60 ? motivo.slice(0, 57) + '...' : motivo;

    let rep;
    if (folioEditando) {
      rep = await SGA.actualizarReporte(folioEditando, { motivo: resumen, datos: d });
      SGA.agregarNotificacion(`Se actualizó el reporte disciplinario ${rep.folio} de ${SGA.nombreCompleto(alumno)}.`);
      UI.toast(`✓ Reporte <b>${rep.folio}</b> actualizado correctamente.`, 'ok', {
        texto: 'Ir a reportes', fn: () => { location.href = '/reportes'; }
      });
    } else {
      rep = await SGA.agregarReporte({
        categoria: 'disciplinario', matricula: alumno.matricula,
        tipo: 'Reporte Disciplinario', motivo: resumen, datos: d
      });
      SGA.agregarNotificacion(`Reporte ${rep.folio}: se notificó al tutor ${alumno.tutor} (Tel: ${alumno.telTutor}) sobre la sanción "${d.sancion}" de ${SGA.nombreCompleto(alumno)}.`);
      UI.toast(`🚨 Sanción <b>${rep.folio}</b> registrada. Se notificó al tutor ${SGA.escapar(alumno.tutor)} (${alumno.telTutor}).`, 'ok', {
        texto: 'Ver PDF', fn: () => DOCS.verReporte(rep)
      });
    }
    UI.actualizarCampana();
    cerrarModal();
    pintarFicha(alumno.matricula);
  });

  /* ---------- Carga inicial ---------- */
  const params = new URLSearchParams(location.search);
  const inicial = params.get('matricula') || localStorage.getItem(ULTIMA_KEY) || '202401042';
  inputMat.value = inicial;
  buscar(inicial, true);

  const editar = params.get('editar');
  if (editar && alumno) {
    const rep = SGA.obtenerReporte(editar);
    if (rep && rep.categoria === 'disciplinario' && rep.matricula === alumno.matricula) {
      setTimeout(() => abrirSancion(rep), 150);
    }
  }
})();
