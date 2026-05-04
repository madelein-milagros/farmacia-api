const { Compra, DetalleCompra, Medicamento, Laboratorio, sequelize } = require('../models');

// Listar todas las compras
const listar = async (req, res) => {
  try {
    const compras = await Compra.findAll({
      include: [
        { model: Laboratorio, as: 'laboratorio', attributes: ['id', 'nombre', 'ruc'] },
        { model: DetalleCompra, as: 'detalles', include: [{ model: Medicamento, as: 'medicamento', attributes: ['id', 'nombre'] }] }
      ],
      order: [['id', 'DESC']]
    });
    return res.status(200).json(compras);
  } catch (error) {
    return res.status(500).json({ error: 'Error al listar compras', detalle: error.message });
  }
};

// Obtener una compra
const obtener = async (req, res) => {
  try {
    const compra = await Compra.findByPk(req.params.id, {
      include: [
        { model: Laboratorio, as: 'laboratorio' },
        { model: DetalleCompra, as: 'detalles', include: [{ model: Medicamento, as: 'medicamento' }] }
      ]
    });
    if (!compra) return res.status(404).json({ error: 'Compra no encontrada' });
    return res.status(200).json(compra);
  } catch (error) {
    return res.status(500).json({ error: 'Error', detalle: error.message });
  }
};

// CREAR compra → AUMENTA STOCK (transacción)
const crear = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { laboratorio_id, detalles } = req.body;

    // Validaciones
    if (!laboratorio_id) {
      await t.rollback();
      return res.status(400).json({ error: 'laboratorio_id es obligatorio' });
    }
    if (!Array.isArray(detalles) || detalles.length === 0) {
      await t.rollback();
      return res.status(400).json({ error: 'Debe incluir al menos un detalle' });
    }

    const lab = await Laboratorio.findByPk(laboratorio_id, { transaction: t });
    if (!lab) {
      await t.rollback();
      return res.status(404).json({ error: 'Laboratorio no encontrado' });
    }

    // Calcular total
    let total = 0;
    for (const d of detalles) {
      if (!d.medicamento_id || !d.cantidad || !d.precio_unitario) {
        await t.rollback();
        return res.status(400).json({ error: 'Cada detalle requiere medicamento_id, cantidad y precio_unitario' });
      }
      total += parseFloat(d.precio_unitario) * parseInt(d.cantidad);
    }

    // Crear la compra
    const compra = await Compra.create({
      laboratorio_id,
      usuario_id: req.usuario.id,
      total
    }, { transaction: t });

    // Crear cada detalle Y AUMENTAR EL STOCK
    for (const d of detalles) {
      const med = await Medicamento.findByPk(d.medicamento_id, { transaction: t });
      if (!med) {
        await t.rollback();
        return res.status(404).json({ error: `Medicamento ${d.medicamento_id} no encontrado` });
      }

      const subtotal = parseFloat(d.precio_unitario) * parseInt(d.cantidad);

      await DetalleCompra.create({
        compra_id: compra.id,
        medicamento_id: d.medicamento_id,
        cantidad: d.cantidad,
        precio_unitario: d.precio_unitario,
        subtotal
      }, { transaction: t });

      // ⭐ AUMENTAR EL STOCK
      med.stock += parseInt(d.cantidad);
      await med.save({ transaction: t });
    }

    await t.commit();

    // Devolver con los detalles incluidos
    const compraCompleta = await Compra.findByPk(compra.id, {
      include: [
        { model: Laboratorio, as: 'laboratorio' },
        { model: DetalleCompra, as: 'detalles', include: [{ model: Medicamento, as: 'medicamento' }] }
      ]
    });

    return res.status(201).json({ mensaje: 'Compra registrada y stock actualizado', compra: compraCompleta });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({ error: 'Error al crear compra', detalle: error.message });
  }
};

module.exports = { listar, obtener, crear };