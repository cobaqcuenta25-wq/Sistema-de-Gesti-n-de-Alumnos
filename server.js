const express = require('express');
const session = require('express-session');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('./conexion');
const { Personal, Estudiante, Reporte, Notificacion } = require('./models/modelos');
const ejemplo = require('./datos-ejemplo.json');
const rutas = require('./routes/rutas');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'cambia_este_texto',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 8 * 60 * 60 * 1000 }
}));
app.use('/', rutas);

const puerto = process.env.PORT || 3000;

async function cargarEjemplo() {
  if (process.env.CARGAR_EJEMPLO === 'false' || (await Estudiante.count()) > 0) return;
  await Estudiante.bulkCreate(ejemplo.alumnos);
  await Reporte.bulkCreate(ejemplo.reportes);
  await Notificacion.bulkCreate(ejemplo.notificaciones.map((n) => ({ texto: n.texto, leida: n.leida })));
}

db.sync()
  .then(async () => {
    const usuarioAdmin = String(process.env.ADMIN_USUARIO || 'admin').trim().toLowerCase();

    await Personal.findOrCreate({
      where: { usuario: usuarioAdmin },
      defaults: {
        usuario: usuarioAdmin,
        nombre: 'Administrador',
        correo: 'admin@cobaq.edu.mx',
        cargo: 'Administrador',
        clave: bcrypt.hashSync(process.env.ADMIN_CLAVE || 'admin123', 10)
      }
    });

    await cargarEjemplo();
    app.listen(puerto, () => console.log('Servidor en el puerto ' + puerto));
  })
  .catch((err) => console.error('Error con la base de datos:', err.message));