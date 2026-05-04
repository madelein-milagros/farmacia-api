const { sequelize } = require('../config/database');

// Importar todos los modelos
const Usuario = require('./Usuario');
const Laboratorio = require('./Laboratorio');
const Medicamento = require('./Medicamento');
const Compra = require('./Compra');
const DetalleCompra = require('./DetalleCompra');
const Venta = require('./Venta');
const DetalleVenta = require('./DetalleVenta');

// =========== ASOCIACIONES ===========

// Usuario 1:N Compras
Usuario.hasMany(Compra, { foreignKey: 'usuario_id', as: 'compras' });
Compra.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });

// Usuario 1:N Ventas
Usuario.hasMany(Venta, { foreignKey: 'usuario_id', as: 'ventas' });
Venta.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });

// Laboratorio 1:N Compras
Laboratorio.hasMany(Compra, { foreignKey: 'laboratorio_id', as: 'compras' });
Compra.belongsTo(Laboratorio, { foreignKey: 'laboratorio_id', as: 'laboratorio' });

// Compra 1:N DetalleCompra
Compra.hasMany(DetalleCompra, { foreignKey: 'compra_id', as: 'detalles' });
DetalleCompra.belongsTo(Compra, { foreignKey: 'compra_id', as: 'compra' });

// Venta 1:N DetalleVenta
Venta.hasMany(DetalleVenta, { foreignKey: 'venta_id', as: 'detalles' });
DetalleVenta.belongsTo(Venta, { foreignKey: 'venta_id', as: 'venta' });

// Medicamento 1:N DetalleCompra
Medicamento.hasMany(DetalleCompra, { foreignKey: 'medicamento_id', as: 'detallesCompras' });
DetalleCompra.belongsTo(Medicamento, { foreignKey: 'medicamento_id', as: 'medicamento' });

// Medicamento 1:N DetalleVenta
Medicamento.hasMany(DetalleVenta, { foreignKey: 'medicamento_id', as: 'detallesVentas' });
DetalleVenta.belongsTo(Medicamento, { foreignKey: 'medicamento_id', as: 'medicamento' });

module.exports = {
  sequelize,
  Usuario,
  Laboratorio,
  Medicamento,
  Compra,
  DetalleCompra,
  Venta,
  DetalleVenta
};