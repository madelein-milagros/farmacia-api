const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Laboratorio = sequelize.define('Laboratorio', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING(150),
    allowNull: false,
    validate: { notEmpty: { msg: 'El nombre es obligatorio' } }
  },
  ruc: {
    type: DataTypes.STRING(11),
    allowNull: false,
    unique: { msg: 'El RUC ya está registrado' },
    validate: {
      len: { args: [11, 11], msg: 'El RUC debe tener 11 dígitos' }
    }
  },
  telefono: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  direccion: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  activo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'laboratorios'
});

module.exports = Laboratorio;