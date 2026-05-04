const PrestamoAprendiz = require('../models/PrestamoAprendiz');
const Equipo = require('../models/Equipo');

// ── CREAR PRÉSTAMO (APRENDIZ EN SALA) ────────────────────────
const crearPrestamo = async (req, res) => {
  try {
    const {
      nombreCompleto,
      tipoDocumento,
      numeroDocumento,
      numeroFicha,
      equiposIds, // Array de IDs de equipos
      fecha,
      horaPrestamo
    } = req.body;

    if (!nombreCompleto || !tipoDocumento || !numeroDocumento || !numeroFicha || !equiposIds || equiposIds.length === 0 || !fecha || !horaPrestamo) {
      return res.status(400).json({
        success: false,
        message: 'Todos los campos son obligatorios y debe seleccionar al menos un equipo',
      });
    }

    // Verificar que los equipos existan y estén disponibles
    const equiposDisponibles = await Equipo.find({
      _id: { $in: equiposIds },
      estado: 'disponible',
    });

    if (equiposDisponibles.length !== equiposIds.length) {
      return res.status(400).json({
        success: false,
        message: 'Uno o más equipos seleccionados no están disponibles o no existen',
      });
    }

    // Crear el registro
    const nuevoPrestamo = await PrestamoAprendiz.create({
      nombreCompleto,
      tipoDocumento,
      numeroDocumento,
      numeroFicha,
      equipos: equiposIds,
      fecha,
      horaPrestamo,
      estado: 'activo'
    });

    // Cambiar el estado de los equipos a "prestado"
    await Equipo.updateMany(
      { _id: { $in: equiposIds } },
      { $set: { estado: 'prestado' } }
    );

    res.status(201).json({
      success: true,
      message: 'Préstamo a aprendiz registrado correctamente',
      data: nuevoPrestamo,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al registrar el préstamo',
      error: error.message,
    });
  }
};

// ── LISTAR PRÉSTAMOS ─────────────────────────────────────────
const listarPrestamos = async (req, res) => {
  try {
    const { estado } = req.query;
    const filtro = {};
    if (estado) filtro.estado = estado;

    // Poblar (populate) la información de los equipos para tener su serial/inventario
    const prestamos = await PrestamoAprendiz.find(filtro)
      .populate('equipos', 'nombre serial tipo estado')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: prestamos.length,
      data: prestamos,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al listar los préstamos',
      error: error.message,
    });
  }
};

// ── FINALIZAR PRÉSTAMO ───────────────────────────────────────
const finalizarPrestamo = async (req, res) => {
  try {
    const prestamo = await PrestamoAprendiz.findById(req.params.id);

    if (!prestamo) {
      return res.status(404).json({
        success: false,
        message: 'Préstamo no encontrado',
      });
    }

    if (prestamo.estado === 'finalizado') {
      return res.status(400).json({
        success: false,
        message: 'El préstamo ya ha sido finalizado anteriormente',
      });
    }

    // Obtener la hora actual en formato HH:MM
    const ahora = new Date();
    // Restamos el offset para la hora local
    ahora.setMinutes(ahora.getMinutes() - ahora.getTimezoneOffset());
    const horaDevolucion = ahora.toISOString().slice(11, 16);

    // Actualizar el préstamo
    prestamo.estado = 'finalizado';
    prestamo.horaDevolucion = horaDevolucion;
    await prestamo.save();

    // Devolver los equipos a estado 'disponible'
    await Equipo.updateMany(
      { _id: { $in: prestamo.equipos } },
      { $set: { estado: 'disponible' } }
    );

    res.status(200).json({
      success: true,
      message: 'Préstamo finalizado y equipos devueltos',
      data: prestamo,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al finalizar el préstamo',
      error: error.message,
    });
  }
};

module.exports = {
  crearPrestamo,
  listarPrestamos,
  finalizarPrestamo,
};
