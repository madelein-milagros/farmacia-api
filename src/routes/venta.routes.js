const { Router } = require('express');
const { listar, obtener, crear } = require('../controllers/venta.controller');
const { verificarAuth } = require('../middleware/auth.middleware');
const { verificarRol } = require('../middleware/roles.middleware');

const router = Router();

router.get('/', verificarAuth, verificarRol('ADMIN', 'VENDEDOR'), listar);
router.get('/:id', verificarAuth, verificarRol('ADMIN', 'VENDEDOR'), obtener);
router.post('/', verificarAuth, verificarRol('ADMIN', 'VENDEDOR'), crear);

module.exports = router;