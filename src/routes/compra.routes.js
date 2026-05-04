const { Router } = require('express');
const { listar, obtener, crear } = require('../controllers/compra.controller');
const { verificarAuth } = require('../middleware/auth.middleware');
const { verificarRol } = require('../middleware/roles.middleware');

const router = Router();

router.get('/', verificarAuth, verificarRol('ADMIN', 'ALMACEN'), listar);
router.get('/:id', verificarAuth, verificarRol('ADMIN', 'ALMACEN'), obtener);
router.post('/', verificarAuth, verificarRol('ADMIN', 'ALMACEN'), crear);

module.exports = router;