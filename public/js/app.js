const UI = (() => {
  const el = (id) => document.getElementById(id);
  const notif = el('notif');
  const menu = el('perfilMenu');

  const f = new Date().toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
  el('date').textContent = f.charAt(0).toUpperCase() + f.slice(1);

  function actualizarCampana() {
    el('dot').classList.toggle('hidden', !SGA.notificaciones().some((n) => !n.leida));
  }

  function pintarAvisos() {
    const lista = SGA.notificaciones();
    notif.innerHTML = '<b>Notificaciones</b>' + (lista.length
      ? '<ul>' + lista.map((n) => `<li class="${n.leida ? '' : 'nueva'}">${SGA.escapar(n.texto)}<small>${new Date(n.fecha).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })}</small></li>`).join('') + '</ul>'
      : '<p>No tienes notificaciones.</p>');
  }

  function toast(texto, tipo = 'info', accion) {
    let cont = document.querySelector('.toasts');
    if (!cont) {
      cont = document.createElement('div');
      cont.className = 'toasts';
      document.body.appendChild(cont);
    }
    const t = document.createElement('div');
    t.className = `toast toast--${tipo}`;
    t.innerHTML = `<span>${texto}</span>`;
    if (accion) {
      const b = document.createElement('button');
      b.textContent = accion.texto;
      b.addEventListener('click', () => { accion.fn(); t.remove(); });
      t.appendChild(b);
    }
    cont.appendChild(t);
    setTimeout(() => t.remove(), accion ? 7000 : 4200);
  }

  el('bell').addEventListener('click', (e) => {
    e.stopPropagation();
    menu.classList.add('hidden');
    const abrir = notif.classList.contains('hidden');
    notif.classList.toggle('hidden');
    if (abrir) {
      pintarAvisos();
      SGA.marcarLeidas();
      actualizarCampana();
    }
  });
  el('perfil').addEventListener('click', (e) => {
    e.stopPropagation();
    notif.classList.add('hidden');
    menu.classList.toggle('hidden');
  });
  notif.addEventListener('click', (e) => e.stopPropagation());
  document.addEventListener('click', () => {
    notif.classList.add('hidden');
    menu.classList.add('hidden');
  });
  window.addEventListener('unhandledrejection', () => toast('No se pudo completar la acción. Revisa tu conexión e inténtalo de nuevo.', 'error'));

  actualizarCampana();
  return { iniciar: () => SGA.sesionActual(), toast, actualizarCampana };
})();
