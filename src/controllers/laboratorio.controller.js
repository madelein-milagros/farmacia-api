const { Laboratorio } = require('../models');

const listar = async (req, res) => {
  try {
    const labs = await Laboratorio.findAll({ where: { activo: true }, order: [['id', 'ASC']] });
    return res.status(200).json(labs);
  } catch (error) {
    return res.status(500).json({ error: 'Error al listar laboratorios', detalle: error.message });
  }
};

const obtener = async (req, res) => {
  try {
    const lab = await Laboratorio.findByPk(req.params.id);
    if (!lab) return res.status(404).json({ error: 'Laboratorio no encontrado' });
    return res.status(200).json(lab);
  } catch (error) {
    return res.status(500).json({ error: 'Error al obtener', detalle: error.message });
  }
};

const crear = async (req, res) => {
  try {
    const { nombre, ruc, telefono, direccion } = req.body;
    if (!nombre || !ruc) return res.status(400).json({ error: 'Nombre y RUC son obligatorios' });

    const nuevo = await Laboratorio.create({ nombre, ruc, telefono, direccion });
    return res.status(201).json({ mensaje: 'Laboratorio creado', laboratorio: nuevo });
  } catch (error) {
    return res.status(400).json({ error: 'Error al crear', detalle: error.message });
  }
};

const actualizar = async (req, res) => {
  try {
    const lab = await Laboratorio.findByPk(req.params.id);
    if (!lab) return res.status(404).json({ error: 'Laboratorio no encontrado' });

    await lab.update(req.body);
    return res.status(200).json({ mensaje: 'Laboratorio actualizado', laboratorio: lab });
  } catch (error) {
    return res.status(400).json({ error: 'Error al actualizar', detalle: error.message });
  }
};

const eliminar = async (req, res) => {
  try {
    const lab = await Laboratorio.findByPk(req.params.id);
    if (!lab) return res.status(404).json({ error: 'Laboratorio no encontrado' });

    await lab.update({ activo: false });
    return res.status(200).json({ mensaje: 'Laboratorio eliminado' });
  } catch (error) {
    return res.status(500).json({ error: 'Error al eliminar', detalle: error.message });
  }
};

module.exports = { listar, obtener, crear, actualizar, eliminar };