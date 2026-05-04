const Solicitud = require('../models/Solicitud');
const RegistroPrestamo = require('../models/RegistroPrestamo');
const Equipo = require('../models/Equipo');
const Usuario = require('../models/Usuario');

// ── CREAR SOLICITUD (usuario pide N equipos) ────────────────────
const crearSolicitud = async (req, res) => {
  try {
    const {
      nombreCompleto,
      documento,
      dependencia,
      cantidadPortatiles = 0,
      cantidadVideoBeams = 0,
      fechaSolicitud,
      observaciones,
    } = req.body;

    const portatiles = parseInt(cantidadPortatiles) || 0;
    const videobeams = parseInt(cantidadVideoBeams) || 0;

    if (!nombreCompleto || !documento || !dependencia || !fechaSolicitud) {
      return res.status(400).json({
        success: false,
        message: 'Todos los campos obligatorios deben completarse',
      });
    }

    if (portatiles === 0 && videobeams === 0) {
      return res.status(400).json({
        success: false,
        message: 'Debe solicitar al menos 1 equipo',
      });
    }

    if (portatiles < 0 || portatiles > 8) {
      return res.status(400).json({
        success: false,
        message: 'La cantidad de portátiles debe estar entre 0 y 8',
      });
    }

    if (videobeams < 0 || videobeams > 1) {
      return res.status(400).json({
        success: false,
        message: 'La cantidad de video beams debe estar entre 0 y 1',
      });
    }

    let tipoEquipoFinal = 'ambos';
    if (portatiles > 0 && videobeams === 0) tipoEquipoFinal = 'computador_portatil';
    if (videobeams > 0 && portatiles === 0) tipoEquipoFinal = 'video_beam';

    const solicitud = await Solicitud.create({
      nombreCompleto,
      documento,
      dependencia,
      tipoEquipo: tipoEquipoFinal,
      usuario: req.usuario._id,
      cantidadEquipos: portatiles + videobeams,
      cantidadPortatiles: portatiles,
      cantidadVideoBeams: videobeams,
      fechaSolicitud: new Date(fechaSolicitud),
      observaciones: observaciones || '',
    });

    res.status(201).json({
      success: true,
      message: 'Solicitud de préstamo enviada correctamente. El administrador la revisará pronto.',
      data: solicitud,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al crear la solicitud',
      error: error.message,
    });
  }
};

// ── LISTAR SOLICITUDES ──────────────────────────────────────────
const listarSolicitudes = async (req, res) => {
  try {
    const { estado } = req.query;
    const filtro = {};
    if (estado) filtro.estado = estado;

    const solicitudes = await Solicitud.find(filtro)
      .populate('usuario', 'nombreCompleto documento dependencia')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: solicitudes.length,
      data: solicitudes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al listar las solicitudes',
      error: error.message,
    });
  }
};

// ── MIS SOLICITUDES (usuario logueado) ──────────────────────────
const misSolicitudes = async (req, res) => {
  try {
    const solicitudes = await Solicitud.find({ usuario: req.usuario._id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: solicitudes.length,
      data: solicitudes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener tus solicitudes',
      error: error.message,
    });
  }
};

// ── APROBAR SOLICITUD (admin elige los equipos) ─────────────────
const aprobarSolicitud = async (req, res) => {
  try {
    const { equiposIds } = req.body; // Array de IDs de equipos elegidos por admin

    const solicitud = await Solicitud.findById(req.params.id);

    if (!solicitud) {
      return res.status(404).json({
        success: false,
        message: 'Solicitud no encontrada',
      });
    }

    if (solicitud.estado !== 'pendiente') {
      return res.status(400).json({
        success: false,
        message: 'Esta solicitud ya fue procesada',
      });
    }

    if (!equiposIds || equiposIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Debes seleccionar al menos un equipo para aprobar la solicitud',
      });
    }

    // Verificar que los equipos existen y están disponibles
    const equiposDisponibles = await Equipo.find({
      _id: { $in: equiposIds },
      estado: 'disponible',
    });

    if (equiposDisponibles.length !== equiposIds.length) {
      return res.status(400).json({
        success: false,
        message: 'Uno o más equipos seleccionados no están disponibles',
      });
    }

    // Buscar si el solicitante tiene cuenta en el sistema
    let usuarioVinculado = null;
    const solicitante = await Usuario.findOne({ documento: solicitud.documento, activo: true });
    if (solicitante && solicitante.rol === 'usuario') {
      usuarioVinculado = solicitante._id;
    }

    // Crear un RegistroPrestamo por cada equipo asignado
    const registros = await Promise.all(
      equiposIds.map(equipoId =>
        RegistroPrestamo.create({
          nombreCompleto: solicitud.nombreCompleto,
          documento: solicitud.documento,
          dependencia: solicitud.dependencia,
          usuario: usuarioVinculado,
          equipo: equipoId,
          fechaSalida: new Date(),
          observaciones: solicitud.observaciones,
        })
      )
    );

    // Marcar los equipos como prestados
    await Equipo.updateMany(
      { _id: { $in: equiposIds } },
      { $set: { estado: 'prestado' } }
    );

    // Marcar la solicitud como aprobada
    solicitud.estado = 'aprobada';
    await solicitud.save();

    res.status(200).json({
      success: true,
      message: `Solicitud aprobada. ${registros.length} equipo(s) asignados y prestados.`,
      data: {
        solicitud,
        registrosCreados: registros.length,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al aprobar la solicitud',
      error: error.message,
    });
  }
};

// ── RECHAZAR SOLICITUD ──────────────────────────────────────────
const rechazarSolicitud = async (req, res) => {
  try {
    const { motivo } = req.body;

    const solicitud = await Solicitud.findById(req.params.id);

    if (!solicitud) {
      return res.status(404).json({
        success: false,
        message: 'Solicitud no encontrada',
      });
    }

    if (solicitud.estado !== 'pendiente') {
      return res.status(400).json({
        success: false,
        message: 'Esta solicitud ya fue procesada',
      });
    }

    solicitud.estado = 'rechazada';
    solicitud.motivoRechazo = motivo || '';
    await solicitud.save();

    res.status(200).json({
      success: true,
      message: 'Solicitud rechazada',
      data: solicitud,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al rechazar la solicitud',
      error: error.message,
    });
  }
};

module.exports = {
  crearSolicitud,
  listarSolicitudes,
  misSolicitudes,
  aprobarSolicitud,
  rechazarSolicitud,
};
