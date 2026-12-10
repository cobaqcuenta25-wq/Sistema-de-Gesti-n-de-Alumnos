const { Sequelize } = require('sequelize');
const e = process.env;

const db = new Sequelize(e.DB_NAME || 'sga_cobaq', e.DB_USER || 'root', e.DB_PASS || '', {
  host: e.DB_HOST || 'gateway01.us-east-1.prod.aws.tidbcloud.com',
  port: e.DB_PORT || 4000,
  dialect: 'mysql',
  logging: false,
  dialectOptions: e.DB_SSL === 'true' ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } } : {}
});

module.exports = db;

