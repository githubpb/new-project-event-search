const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DATABASE_URL || process.env.DATABASE || 'postgres://postgres:postgres@localhost:5432/events', {
  dialect: 'postgres',
  logging: false,
});

module.exports = sequelize;
