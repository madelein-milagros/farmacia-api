const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const authRoutes = require('./routes/auth.routes');
const medicamentoRoutes = require('./routes/medicamento.routes');
const laboratorioRoutes = require('./routes/laboratorio.routes');
const compraRoutes = require('./routes/compra.routes');
const ventaRoutes = require('./routes/venta.routes');

const app = express();

// Middleware globales
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({
    message: 'API de Farmacia funcionando ✅',
    version: '1.0.0',
    autor: 'Milagros Ramos',
    descripcion: 'API REST para gestión de farmacia con autenticación y roles'
  });
});

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/medicamentos', medicamentoRoutes);
app.use('/api/laboratorios', laboratorioRoutes);
app.use('/api/compras', compraRoutes);
app.use('/api/ventas', ventaRoutes);

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejo global de errores
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor'
  });
});

module.exports = app;