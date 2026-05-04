const { Venta, DetalleVenta, Medicamento, Usuario, sequelize } = require('../models');

const listar = async (req, res) => {
  try {
    const ventas = await Venta.findAll({
      include: [
        { model: Usuario, as: 'usuario', attributes: ['id', 'nombre'] },
        { model: DetalleVenta, as: 'detalles', include: [{ model: Medicamento, as: 'medicamento', attributes: ['id', 'nombre'] }] }
      ],
      order: [['id', 'DESC']]
    });
    return res.status(200).json(ventas);
  } catch (error) {
    return res.status(500).json({ error: 'Error al listar ventas', detalle: error.message });
  }
};

const obtener = async (req, res) => {
  try {
    const venta = await Venta.findByPk(req.params.id, {
      include: [
        { model: Usuario, as: 'usuario', attributes: ['id', 'nombre'] },
        { model: DetalleVenta, as: 'detalles', include: [{ model: Medicamento, as: 'medicamento' }] }
      ]
    });
    if (!venta) return res.status(404).json({ error: 'Venta no encontrada' });
    return res.status(200).json(venta);
  } catch (error) {
    return res.status(500).json({ error: 'Error', detalle: error.message });
  }
};

// CREAR venta → VALIDA STOCK + DESCUENTA STOCK (transacción)
const crear = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { detalles } = req.body;

    if (!Array.isArray(detalles) || detalles.length === 0) {
      await t.rollback();
      return res.status(400).json({ error: 'Debe incluir al menos un detalle' });
    }

    // PRIMERA PASADA: validar stock disponible de TODOS los items antes de tocar nada
    for (const d of detalles) {
      if (!d.medicamento_id || !d.cantidad) {
        await t.rollback();
        return res.status(400).json({ error: 'Cada detalle requiere medicamento_id y cantidad' });
      }
      const med = await Medicamento.findByPk(d.medicamento_id, { transaction: t });
      if (!med) {
        await t.rollback();
        return res.status(404).json({ error: `Medicamento ${d.medicamento_id} no encontrado` });
      }
      if (med.stock < parseInt(d.cantidad)) {
        await t.rollback();
        return res.status(400).json({
          error: `Stock insuficiente para ${med.nombre}. Disponible: ${med.stock}, solicitado: ${d.cantidad}`
        });
      }
    }

    // Calcular total y crear la venta
    let total = 0;
    const detallesProcesados = [];

    for (const d of detalles) {
      const med = await Medicamento.findByPk(d.medicamento_id, { transaction: t });
      const precio_unitario = parseFloat(med.precio);
      const subtotal = precio_unitario * parseInt(d.cantidad);
      total += subtotal;
      detallesProcesados.push({ ...d, precio_unitario, subtotal, medicamento: med });
    }

    const venta = await Venta.create({
      usuario_id: req.usuario.id,
      total
    }, { transaction: t });

    // SEGUNDA PASADA: crear detalles y DESCONTAR stock
    for (const d of detallesProcesados) {
      await DetalleVenta.create({
        venta_id: venta.id,
        medicamento_id: d.medicamento_id,
        cantidad: d.cantidad,
        precio_unitario: d.precio_unitario,
        subtotal: d.subtotal
      }, { transaction: t });

      // ⭐ DESCONTAR EL STOCK
      d.medicamento.stock -= parseInt(d.cantidad);
      await d.medicamento.save({ transaction: t });
    }

    await t.commit();

    const ventaCompleta = await Venta.findByPk(venta.id, {
      include: [
        { model: Usuario, as: 'usuario', attributes: ['id', 'nombre'] },
        { model: DetalleVenta, as: 'detalles', include: [{ model: Medicamento, as: 'medicamento' }] }
      ]
    });

    return res.status(201).json({ mensaje: 'Venta registrada y stock descontado', venta: ventaCompleta });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({ error: 'Error al crear venta', detalle: error.message });
  }
};

module.exports = { listar, obtener, crear };