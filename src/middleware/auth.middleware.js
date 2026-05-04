const { verificarToken } = require('../utils/jwt');
const { Usuario } = require('../models');

const verificarAuth = async (req, res, next) => {
  try {
    // 1. Leer el header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Token no proporcionado. Use formato: Bearer <token>'
      });
    }

    // 2. Extraer el token
    const token = authHeader.split(' ')[1];

    // 3. Verificar el token
    const decoded = verificarToken(token);

    // 4. Verificar que el usuario existe y está activo
    const usuario = await Usuario.findByPk(decoded.id);

    if (!usuario) {
      return res.status(401).json({ error: 'Usuario no encontrado' });
    }

    if (!usuario.activo) {
      return res.status(403).json({ error: 'Usuario desactivado' });
    }

    // 5. Adjuntar el usuario al request para usarlo después
    req.usuario = {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expirado' });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Token inválido' });
    }
    return res.status(500).json({ error: 'Error al verificar el token' });
  }
};

module.exports = { verificarAuth };