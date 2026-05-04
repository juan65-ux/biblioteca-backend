const Usuario = require('../models/Usuario');

// ── LISTAR USUARIOS (SOLO ADMIN) ─────────────────────────────
const listarUsuarios = async (req, res) => {
  try {
    const usuarios = await Usuario.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      total: usuarios.length,
      data: usuarios,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al listar usuarios',
      error: error.message,
    });
  }
};

// ── ACTIVAR / DESACTIVAR USUARIO (SOLO ADMIN) ────────────────
const cambiarEstadoUsuario = async (req, res) => {
  try {
    const { activo } = req.body;

    if (typeof activo !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'El campo activo debe ser true o false',
      });
    }

    const usuario = await Usuario.findByIdAndUpdate(
      req.params.id,
      { activo },
      { new: true }
    );

    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado',
      });
    }

   res.status(200).json({
      success: true,
      message: `Usuario ${activo ? 'activado' : 'desactivado'} correctamente`,
      data: usuario,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al cambiar estado del usuario',
      error: error.message,
    });
  }
};

// ── CREAR USUARIO (SOLO ADMIN) ───────────────────────────────
const crearUsuario = async (req, res) => {
  try {
    const { nombreCompleto, documento, contrasena, dependencia, rol } = req.body;

    if (!nombreCompleto || !documento || !contrasena || !dependencia) {
      return res.status(400).json({
        success: false,
        message: 'Todos los campos marcados son obligatorios',
      });
    }

    // Check if user already exists
    const usuarioExistente = await Usuario.findOne({ documento });
    if (usuarioExistente) {
      return res.status(400).json({
        success: false,
        message: 'Ya existe un usuario registrado con ese documento',
      });
    }

    const nuevoRol = rol === 'admin' ? 'admin' : 'usuario';

    const usuario = await Usuario.create({
      nombreCompleto,
      documento,
      contrasena, // Pre-save hook encrypts this
      dependencia,
      rol: nuevoRol,
    });

    res.status(201).json({
      success: true,
      message: 'Usuario creado correctamente',
      data: {
        id: usuario._id,
        nombreCompleto: usuario.nombreCompleto,
        documento: usuario.documento,
        dependencia: usuario.dependencia,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al crear el usuario',
      error: error.message,
    });
  }
};

module.exports = { listarUsuarios, cambiarEstadoUsuario, crearUsuario };