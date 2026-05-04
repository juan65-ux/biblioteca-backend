// Script temporal para encontrar y eliminar el registro de camila
require('dotenv').config();
const mongoose = require('mongoose');
const Equipo = require('./src/models/Equipo');
const RegistroPrestamo = require('./src/models/RegistroPrestamo');

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Conectado a MongoDB');

  // Buscar registros de camila
  const registros = await RegistroPrestamo.find({ documento: '1077846004' }).populate('equipo');
  
  console.log(`\nRegistros encontrados para documento 1077846004: ${registros.length}`);
  registros.forEach(r => {
    console.log(`  ID: ${r._id}`);
    console.log(`  Nombre: ${r.nombreCompleto}`);
    console.log(`  Estado: ${r.estado}`);
    console.log(`  Usuario ref: ${r.usuario}`);
    console.log(`  Equipo: ${r.equipo?.nombre || 'N/A'}`);
    console.log(`  Fecha salida: ${r.fechaSalida}`);
    console.log(`  Fecha devolucion: ${r.fechaDevolucion}`);
    console.log('  ---');
  });

  // Eliminar todos los registros de camila
  if (registros.length > 0) {
    const result = await RegistroPrestamo.deleteMany({ documento: '1077846004' });
    console.log(`\n✅ Eliminados ${result.deletedCount} registro(s) de camila`);
  } else {
    console.log('\nNo se encontraron registros para eliminar');
  }

  await mongoose.disconnect();
  console.log('Desconectado de MongoDB');
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
