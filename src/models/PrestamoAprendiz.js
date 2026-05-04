const mongoose = require('mongoose');

const prestamoAprendizSchema = new mongoose.Schema(
  {
    nombreCompleto: {
      type: String,
      required: [true, 'El nombre completo es obligatorio'],
      trim: true,
    },

    tipoDocumento: {
      type: String,
      required: [true, 'El tipo de documento es obligatorio'],
      trim: true,
    },

    numeroDocumento: {
      type: String,
      required: [true, 'El número de documento es obligatorio'],
      trim: true,
    },

    numeroFicha: {
      type: String,
      required: [true, 'El número de ficha es obligatorio'],
      trim: true,
    },

    // Arreglo de referencias a los equipos reales en el inventario
    equipos: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Equipo',
        required: [true, 'Debe seleccionar al menos un equipo'],
      }
    ],

    fecha: {
      type: Date,
      required: [true, 'La fecha es obligatoria'],
    },

    horaPrestamo: {
      type: String,
      required: [true, 'La hora de préstamo es obligatoria'],
    },

    estado: {
      type: String,
      enum: {
        values: ['activo', 'finalizado'],
        message: 'Estado inválido',
      },
      default: 'activo',
    },

    horaDevolucion: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const PrestamoAprendiz = mongoose.model('PrestamoAprendiz', prestamoAprendizSchema);

module.exports = PrestamoAprendiz;
