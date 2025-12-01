import { sequelize } from '../config/database.js';
import { 
  User, 
  School, 
  Subject, 
  Period, 
  GradeReport, 
  Certificate 
} from '../models/index.js';

const clearDatabase = async () => {
  try {
    console.log('🗑️  Iniciando limpieza de base de datos...\n');

    // Desactivar verificaciones de claves foráneas temporalmente
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');

    // Eliminar todos los registros de cada tabla
    console.log('Eliminando certificados...');
    await Certificate.destroy({ where: {}, truncate: true });
    
    console.log('Eliminando reportes de calificaciones...');
    await GradeReport.destroy({ where: {}, truncate: true });
    
    console.log('Eliminando periodos...');
    await Period.destroy({ where: {}, truncate: true });
    
    console.log('Eliminando materias...');
    await Subject.destroy({ where: {}, truncate: true });
    
    console.log('Eliminando usuarios...');
    await User.destroy({ where: {}, truncate: true });
    
    console.log('Eliminando colegios...');
    await School.destroy({ where: {}, truncate: true });

    // Reactivar verificaciones de claves foráneas
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');

    // Reiniciar los AUTO_INCREMENT de cada tabla
    console.log('\nReiniciando contadores AUTO_INCREMENT...');
    await sequelize.query('ALTER TABLE users AUTO_INCREMENT = 1');
    await sequelize.query('ALTER TABLE schools AUTO_INCREMENT = 1');
    await sequelize.query('ALTER TABLE subjects AUTO_INCREMENT = 1');
    await sequelize.query('ALTER TABLE periods AUTO_INCREMENT = 1');
    await sequelize.query('ALTER TABLE grade_reports AUTO_INCREMENT = 1');
    await sequelize.query('ALTER TABLE certificates AUTO_INCREMENT = 1');

    console.log('\n✅ Base de datos limpiada exitosamente!');
    console.log('\n📊 Resumen:');
    console.log('   - Todos los usuarios eliminados');
    console.log('   - Todos los colegios eliminados');
    console.log('   - Todas las materias eliminadas');
    console.log('   - Todos los periodos eliminados');
    console.log('   - Todas las calificaciones eliminadas');
    console.log('   - Todos los certificados eliminados');
    console.log('   - Contadores AUTO_INCREMENT reiniciados\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error al limpiar la base de datos:', error);
    process.exit(1);
  }
};

// Ejecutar el script
clearDatabase();
