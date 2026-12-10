const { DataTypes: D } = require('sequelize');
const db = require('../conexion');

const Personal = db.define('Personal', {
  usuario: { type: D.STRING(30), allowNull: false, unique: true },
  nombre: { type: D.STRING(100), allowNull: false },
  correo: { type: D.STRING(100) },
  clave: { type: D.STRING(100), allowNull: false },
  cargo: { type: D.STRING(40), allowNull: false }
}, { tableName: 'personal' });

const Estudiante = db.define('Estudiante', {
  matricula: { type: D.STRING(9), allowNull: false, unique: true },
  apellidos: { type: D.STRING(80), allowNull: false },
  nombres: { type: D.STRING(80), allowNull: false },
  plantel: { type: D.STRING(60) },
  semestre: { type: D.INTEGER },
  grupo: { type: D.STRING(10) },
  turno: { type: D.STRING(15) },
  tutor: { type: D.STRING(100) },
  telTutor: { type: D.STRING(20) },
  estatus: { type: D.STRING(20), defaultValue: 'Regular' }
}, { tableName: 'estudiantes' });

const Reporte = db.define('Reporte', {
  folio: { type: D.STRING(20), allowNull: false, unique: true },
  categoria: { type: D.STRING(20), allowNull: false },
  matricula: { type: D.STRING(9), allowNull: false },
  tipo: { type: D.STRING(60) },
  motivo: { type: D.STRING(255) },
  fechaRegistro: { type: D.DATEONLY },
  datos: { type: D.JSON }
}, { tableName: 'reportes' });

const Notificacion = db.define('Notificacion', {
  texto: { type: D.STRING(500), allowNull: false },
  leida: { type: D.BOOLEAN, defaultValue: false }
}, { tableName: 'notificaciones' });


const TokenRecuperacion = db.define('TokenRecuperacion', {
  correo: { type: D.STRING(100), allowNull: false },
  token: { type: D.STRING(128), allowNull: false, unique: true },
  expiraEn: { type: D.DATE, allowNull: false }
}, { tableName: 'tokens_recuperacion' });

module.exports = { Personal, Estudiante, Reporte, Notificacion, TokenRecuperacion };