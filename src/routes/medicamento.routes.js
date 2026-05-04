const { Router } = require('express');
const { listar, obtener, crear, actualizar, eliminar } = require('../controllers/medicamento.controller');
const { verificarAuth } = require('../middleware/auth.middleware');
const { verificarRol } = require('../middleware/roles.middleware');

const router = Router();

// Todos los autenticados pueden listar y ver
router.get('/', verificarAuth, listar);
router.get('/:id', verificarAuth, obtener);

// Solo ADMIN y ALMACEN crean y actualizan
router.post('/', verificarAuth, verificarRol('ADMIN', 'ALMACEN'), crear);
router.put('/:id', verificarAuth, verificarRol('ADMIN', 'ALMACEN'), actualizar);

// Solo ADMIN elimina
router.delete('/:id', verificarAuth, verificarRol('ADMIN'), eliminar);

module.exports = router;