const express = require('express');
const router = express.Router();
const {
  crearPrestamo,
  listarPrestamos,
  finalizarPrestamo,
} = require('../controllers/prestamoAprendizController');
const { proteger, soloAdmin } = require('../middlewares/auth');

// Todas estas rutas son exclusivas para administradores
router.use(proteger, soloAdmin);

// GET /api/prestamos-aprendices → Listar todos los préstamos a aprendices
// POST /api/prestamos-aprendices → Crear nuevo préstamo
router.route('/').get(listarPrestamos).post(crearPrestamo);

// PATCH /api/prestamos-aprendices/:id/finalizar → Marcar como devuelto
router.patch('/:id/finalizar', finalizarPrestamo);

module.exports = router;
