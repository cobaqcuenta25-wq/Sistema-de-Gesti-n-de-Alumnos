const router = require('express').Router();
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const bcrypt = require('bcryptjs');
const { Personal, Estudiante, Reporte, Notificacion, TokenRecuperacion } = require('../models/modelos');

const envolver = (fn) => (req, res, next) => fn(req, res, next).catch((e) => {
  console.error(e.message);
  res.status(500).send('Error del servidor');
});
const auth = (req, res, next) => (req.session.u ? next() : res.redirect('/'));
const authApi = (req, res, next) => (req.session.u ? next() : res.status(401).json({ error: 'No autorizado' }));

const objeto = (x) => (typeof x === 'string' ? JSON.parse(x) : x);
const plano = (r) => ({
  folio: r.folio, categoria: r.categoria, matricula: r.matricula, tipo: r.tipo,
  motivo: r.motivo, fechaRegistro: r.fechaRegistro, datos: objeto(r.datos)
});
const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' });

async function siguienteFolio() {
  const todos = await Reporte.findAll({ attributes: ['folio'] });
  const max = todos.reduce((m, r) => Math.max(m, parseInt(r.folio.split('-').pop(), 10) || 0), 0);
  return `#REP-${new Date().getFullYear()}-${String(max + 1).padStart(3, '0')}`;
}

async function cargar(req, completo) {
  const notis = await Notificacion.findAll({ order: [['id', 'DESC']], limit: 30 });
  const datos = {
    sesion: req.session.u, alumnos: [], reportes: [],
    notificaciones: notis.map((n) => ({ id: n.id, texto: n.texto, leida: !!n.leida, fecha: n.createdAt }))
  };
  if (completo) {
    datos.alumnos = (await Estudiante.findAll({ order: [['matricula', 'ASC']] })).map((a) => a.toJSON());
    datos.reportes = (await Reporte.findAll({ order: [['folio', 'ASC']] })).map(plano);
  }
  return datos;
}

router.get('/', (req, res) => {
  if (req.session.u) return res.redirect('/inicio');
  res.render('pages/login', { error: null });
});

router.post('/login', envolver(async (req, res) => {
  const usuario = String(req.body.usuario || '').trim().toLowerCase();
  const u = await Personal.findOne({ where: { usuario } });
  if (u && bcrypt.compareSync(String(req.body.clave || ''), u.clave)) {
    req.session.u = { nombre: u.nombre, correo: u.correo, cargo: u.cargo };
    return res.redirect('/inicio');
  }
  res.render('pages/login', { error: 'Usuario o contraseña incorrectos' });
}));

router.get('/inicio', auth, envolver(async (req, res) => {
  const matricula = await Estudiante.count();
  res.render('pages/inicio', { u: req.session.u, pagina: 'inicio', matricula, datos: await cargar(req, false) });
}));

router.get('/busqueda', auth, envolver(async (req, res) => {
  res.render('pages/busqueda', { u: req.session.u, pagina: 'busqueda', datos: await cargar(req, true) });
}));

router.get('/reportes', auth, envolver(async (req, res) => {
  res.render('pages/reportes', { u: req.session.u, pagina: 'reportes', datos: await cargar(req, true) });
}));

router.get('/salir', (req, res) => req.session.destroy(() => res.redirect('/')));

router.post('/api/reportes', authApi, envolver(async (req, res) => {
  const { categoria, matricula, tipo, motivo, datos } = req.body;
  if (!['justificante', 'disciplinario'].includes(categoria) || !datos || typeof datos !== 'object') {
    return res.status(400).json({ error: 'Datos no válidos' });
  }
  if (!(await Estudiante.findOne({ where: { matricula: String(matricula) } }))) {
    return res.status(404).json({ error: 'Alumno no encontrado' });
  }
  const r = await Reporte.create({
    folio: await siguienteFolio(), categoria, matricula: String(matricula),
    tipo: String(tipo || '').slice(0, 60), motivo: String(motivo || '').slice(0, 255),
    fechaRegistro: hoy(), datos
  });
  res.json(plano(r));
}));

router.put('/api/reportes/:folio', authApi, envolver(async (req, res) => {
  const r = await Reporte.findOne({ where: { folio: req.params.folio } });
  if (!r) return res.status(404).json({ error: 'Reporte no encontrado' });
  const { motivo, datos } = req.body;
  await r.update({ motivo: String(motivo || r.motivo).slice(0, 255), datos: datos && typeof datos === 'object' ? datos : r.datos });
  res.json(plano(r));
}));

router.post('/api/notificaciones', authApi, envolver(async (req, res) => {
  const texto = String(req.body.texto || '').slice(0, 500);
  if (!texto) return res.status(400).json({ error: 'Texto vacío' });
  const n = await Notificacion.create({ texto });
  res.json({ id: n.id });
}));

router.post('/api/notificaciones/leidas', authApi, envolver(async (req, res) => {
  await Notificacion.update({ leida: true }, { where: { leida: false } });
  res.json({ ok: true });
}));

///
function claveValida(clave) {
  return typeof clave === 'string' && clave.length >= 8 && /[A-Za-z]/.test(clave) && /\d/.test(clave);
}

function correoValido(correo) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
}

router.get('/recuperar', (req, res) => {
  res.render('pages/recuperar', { error: null, info: null, enlace: null, correoValor: '' });
});

router.post('/recuperar', envolver(async (req, res) => {
  const correo = String(req.body.correo || '').trim().toLowerCase();

  if (!correo || !correoValido(correo)) {
    return res.render('pages/recuperar', {
      error: 'Escribe un correo electrónico válido.',
      info: null,
      enlace: null,
      correoValor: correo
    });
  }

  const usuario = await Personal.findOne({ where: { correo } });
  if (!usuario) {
    return res.render('pages/recuperar', {
      error: 'No existe ninguna cuenta registrada con ese correo.',
      info: null,
      enlace: null,
      correoValor: correo
    });
  }

  await TokenRecuperacion.destroy({ where: { correo } });
  const token = crypto.randomBytes(32).toString('hex');
  const expiraEn = new Date(Date.now() + 30 * 60 * 1000);
  await TokenRecuperacion.create({ correo, token, expiraEn });

  const enlace = `/restablecer?token=${encodeURIComponent(token)}`;

  res.render('pages/recuperar', {
    error: null,
    info: `Enviamos un enlace de recuperación a ${correo}. El enlace vence en 30 minutos.`,
    enlace,
    correoValor: correo
  });
}));

router.get('/restablecer', envolver(async (req, res) => {
  const token = String(req.query.token || '').trim();
  const registro = token ? await TokenRecuperacion.findOne({ where: { token } }) : null;
  const valido = Boolean(registro && new Date(registro.expiraEn).getTime() > Date.now());

  res.render('pages/restablecer', {
    token,
    valido,
    exito: null,
    error: valido ? null : 'El enlace de recuperación no es válido o ya venció'
  });
}));

router.post('/restablecer', envolver(async (req, res) => {
  const token = String(req.body.token || '').trim();
  const nueva = String(req.body.nueva || '');
  const confirmar = String(req.body.confirmar || '');

  const registro = token ? await TokenRecuperacion.findOne({ where: { token } }) : null;
  if (!registro || new Date(registro.expiraEn).getTime() <= Date.now()) {
    return res.render('pages/restablecer', {
      token,
      valido: false,
      exito: null,
      error: 'El enlace de recuperación no es válido o ya venció'
    });
  }

  if (!claveValida(nueva)) {
    return res.render('pages/restablecer', {
      token,
      valido: true,
      exito: null,
      error: 'La contraseña debe tener al menos 8 caracteres e incluir al menos una letra y un número.'
    });
  }

  if (nueva !== confirmar) {
    return res.render('pages/restablecer', {
      token,
      valido: true,
      exito: null,
      error: 'Las contraseñas no coinciden.'
    });
  }

  const usuario = await Personal.findOne({ where: { correo: registro.correo } });
  if (!usuario) {
    await TokenRecuperacion.destroy({ where: { token } });
    return res.render('pages/restablecer', {
      token,
      valido: false,
      exito: null,
      error: 'El enlace de recuperación no es válido o ya venció'
    });
  }

  await usuario.update({ clave: bcrypt.hashSync(nueva, 10) });
  await TokenRecuperacion.destroy({ where: { token } });

  res.render('pages/restablecer', {
    token: '',
    valido: false,
    exito: '¡Listo! Tu contraseña se restableció…',
    error: null
  });
}));

module.exports = router;
