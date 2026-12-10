const { Sequelize } = require('sequelize');
const e = process.env;

const usarSSL =
  e.DB_SSL === undefined
    ? true
    : String(e.DB_SSL).trim().toLowerCase() === 'true';

const conexion = new Sequelize(
  e.DB_NAME || 'sga_cobaq',
  e.DB_USER,
  e.DB_PASS,
  {
    host: e.DB_HOST || 'gateway01.us-east-1.prod.aws.tidbcloud.com',
    port: Number(e.DB_PORT || 4000),
    dialect: 'mysql',
    logging: false,
    dialectOptions: usarSSL
      ? {
        ssl: {
          minVersion: 'TLSv1.2',
          rejectUnauthorized: true
        }
      }
      : {}
  }
);

conexion
  .sync({ force: false })
  .then(() => {
    console.log('Conectado exitosamente a la BD');
  })
  .catch((err) => {
    console.log('Error al conectarse a la BD:' + err);
  });

module.exports = conexion;