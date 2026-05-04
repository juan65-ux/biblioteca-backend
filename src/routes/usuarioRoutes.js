const express = require('express');
const router = express.Router();
const { listarUsuarios, cambiarEstadoUsuario, crearUsuario } = require('../controllers/usuarioController');
const { proteger, soloAdmin } = require('../middlewares/auth');

// Todas las rutas de usuarios requieren ser admin
// GET /api/usuarios → Listar todos los usuarios
// POST /api/usuarios → Crear un nuevo usuario
router.route('/').get(proteger, soloAdmin, listarUsuarios).post(proteger, soloAdmin, crearUsuario);

// PATCH /api/usuarios/:id/estado → Activar o desactivar usuario
router.patch('/:id/estado', proteger, soloAdmin, cambiarEstadoUsuario);

module.exports = router;