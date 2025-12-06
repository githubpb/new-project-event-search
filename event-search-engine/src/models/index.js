const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const HistoricalEvent = sequelize.define('HistoricalEvent', {
  event_id: {
    type: DataTypes.UUID,
    primaryKey: true,
  },
  event_name: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  description: DataTypes.TEXT,
  start_date: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  end_date: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  duration_minutes: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  parent_event_id: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  metadata: {
    type: DataTypes.JSONB,
    allowNull: true,
  }
}, {
  tableName: 'historical_events',
  underscored: true, 
  timestamps: true,
});

module.exports = { sequelize, HistoricalEvent };
