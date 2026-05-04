const { Router } = require('express');
const { listar, obtener, crear, actualizar, eliminar } = require('../controllers/laboratorio.controller');
const { verificarAuth } = require('../middleware/auth.middleware');
const { verificarRol } = require('../middleware/roles.middleware');

const router = Router();

router.get('/', verificarAuth, listar);
router.get('/:id', verificarAuth, obtener);
router.post('/', verificarAuth, verificarRol('ADMIN', 'ALMACEN'), crear);
router.put('/:id', verificarAuth, verificarRol('ADMIN', 'ALMACEN'), actualizar);
router.delete('/:id', verificarAuth, verificarRol('ADMIN'), eliminar);

module.exports = router;