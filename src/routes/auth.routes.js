const { Router } = require('express');
const { register, login, perfil } = require('../controllers/auth.controller');
const { verificarAuth } = require('../middleware/auth.middleware');

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/perfil', verificarAuth, perfil); // ruta protegida

module.exports = router;