const express = require('express');
const router = express.Router();
const {
  crearSolicitud,
  listarSolicitudes,
  misSolicitudes,
  aprobarSolicitud,
  rechazarSolicitud,
} = require('../controllers/solicitudController');
const { proteger, soloAdmin } = require('../middlewares/auth');

// POST /api/solicitudes → Crear solicitud (usuario logueado)
router.post('/', proteger, crearSolicitud);

// GET /api/solicitudes/mis-solicitudes → Ver mis solicitudes
router.get('/mis-solicitudes', proteger, misSolicitudes);

// GET /api/solicitudes → Listar todas (solo admin)
router.get('/', proteger, soloAdmin, listarSolicitudes);

// PATCH /api/solicitudes/:id/aprobar → Aprobar solicitud (admin elige equipos)
router.patch('/:id/aprobar', proteger, soloAdmin, aprobarSolicitud);

// PATCH /api/solicitudes/:id/rechazar → Rechazar solicitud
router.patch('/:id/rechazar', proteger, soloAdmin, rechazarSolicitud);

module.exports = router;
