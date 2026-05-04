const mongoose = require('mongoose');

const solicitudSchema = new mongoose.Schema(
  {
    // Datos del solicitante
    nombreCompleto: {
      type: String,
      required: [true, 'El nombre completo es obligatorio'],
      trim: true,
    },

    documento: {
      type: String,
      required: [true, 'El documento es obligatorio'],
      trim: true,
    },

    dependencia: {
      type: String,
      required: [true, 'La dependencia es obligatoria'],
      trim: true,
    },

    // Referencia al usuario que creó la solicitud
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      default: null,
    },

    // Tipo de equipo solicitado
    tipoEquipo: {
      type: String,
      enum: {
        values: ['computador_portatil', 'video_beam', 'ambos'],
        message: 'Tipo de equipo inválido',
      },
      default: 'computador_portatil',
    },

    // Cantidad de equipos solicitados (para compatibilidad o suma)
    cantidadEquipos: {
      type: Number,
      default: 0,
    },

    cantidadPortatiles: {
      type: Number,
      default: 0,
    },

    cantidadVideoBeams: {
      type: Number,
      default: 0,
    },

    fechaSolicitud: {
      type: Date,
      required: [true, 'La fecha de solicitud es obligatoria'],
    },

    estado: {
      type: String,
      enum: {
        values: ['pendiente', 'aprobada', 'rechazada'],
        message: 'Estado inválido',
      },
      default: 'pendiente',
    },

    observaciones: {
      type: String,
      trim: true,
      default: '',
    },

    // Motivo de rechazo (si aplica)
    motivoRechazo: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Solicitud = mongoose.model('Solicitud', solicitudSchema);

module.exports = Solicitud;
