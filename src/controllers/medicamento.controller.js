const { Medicamento } = require('../models');

// GET /api/medicamentos  - Listar todos
const listar = async (req, res) => {
  try {
    const medicamentos = await Medicamento.findAll({
      where: { activo: true },
      order: [['id', 'ASC']]
    });
    return res.status(200).json(medicamentos);
  } catch (error) {
    return res.status(500).json({ error: 'Error al listar medicamentos', detalle: error.message });
  }
};

// GET /api/medicamentos/:id  - Obtener uno
const obtener = async (req, res) => {
  try {
    const medicamento = await Medicamento.findByPk(req.params.id);
    if (!medicamento) return res.status(404).json({ error: 'Medicamento no encontrado' });
    return res.status(200).json(medicamento);
  } catch (error) {
    return res.status(500).json({ error: 'Error al obtener medicamento', detalle: error.message });
  }
};

// POST /api/medicamentos  - Crear
const crear = async (req, res) => {
  try {
    const { nombre, descripcion, precio, stock, fecha_vencimiento } = req.body;

    if (!nombre || precio === undefined) {
      return res.status(400).json({ error: 'Nombre y precio son obligatorios' });
    }

    const nuevo = await Medicamento.create({
      nombre,
      descripcion,
      precio,
      stock: stock || 0,
      fecha_vencimiento
    });

    return res.status(201).json({ mensaje: 'Medicamento creado', medicamento: nuevo });
  } catch (error) {
    return res.status(400).json({ error: 'Error al crear medicamento', detalle: error.message });
  }
};

// PUT /api/medicamentos/:id  - Actualizar
const actualizar = async (req, res) => {
  try {
    const medicamento = await Medicamento.findByPk(req.params.id);
    if (!medicamento) return res.status(404).json({ error: 'Medicamento no encontrado' });

    const { nombre, descripcion, precio, stock, fecha_vencimiento } = req.body;
    await medicamento.update({ nombre, descripcion, precio, stock, fecha_vencimiento });

    return res.status(200).json({ mensaje: 'Medicamento actualizado', medicamento });
  } catch (error) {
    return res.status(400).json({ error: 'Error al actualizar', detalle: error.message });
  }
};

// DELETE /api/medicamentos/:id  - Eliminar (soft delete)
const eliminar = async (req, res) => {
  try {
    const medicamento = await Medicamento.findByPk(req.params.id);
    if (!medicamento) return res.status(404).json({ error: 'Medicamento no encontrado' });

    await medicamento.update({ activo: false });
    return res.status(200).json({ mensaje: 'Medicamento eliminado' });
  } catch (error) {
    return res.status(500).json({ error: 'Error al eliminar', detalle: error.message });
  }
};

module.exports = { listar, obtener, crear, actualizar, eliminar };