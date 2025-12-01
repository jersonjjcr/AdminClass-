import { sequelize } from '../config/database.js';

const migrateSchoolAccessCodes = async () => {
  try {
    console.log('🔄 Iniciando migración de códigos de acceso...\n');

    // Agregar columnas a la tabla schools
    await sequelize.query(`
      ALTER TABLE schools 
      ADD COLUMN IF NOT EXISTS teacherAccessCode VARCHAR(20) NULL,
      ADD COLUMN IF NOT EXISTS studentAccessCode VARCHAR(20) NULL,
      ADD COLUMN IF NOT EXISTS accessCodeExpiry DATETIME NULL,
      ADD COLUMN IF NOT EXISTS currentAcademicYear INT DEFAULT ${new Date().getFullYear()},
      ADD COLUMN IF NOT EXISTS currentPeriod INT DEFAULT 1;
    `);

    console.log('✅ Columnas agregadas exitosamente');

    // Crear índices únicos solo si no existen
    try {
      await sequelize.query(`
        CREATE UNIQUE INDEX idx_teacher_access_code ON schools(teacherAccessCode);
      `);
      console.log('✅ Índice de teacherAccessCode creado');
    } catch (error) {
      if (error.original?.errno === 1061) {
        console.log('⚠️  Índice de teacherAccessCode ya existe');
      } else {
        console.error('❌ Error creando índice teacher:', error.message);
      }
    }

    try {
      await sequelize.query(`
        CREATE UNIQUE INDEX idx_student_access_code ON schools(studentAccessCode);
      `);
      console.log('✅ Índice de studentAccessCode creado');
    } catch (error) {
      if (error.original?.errno === 1061) {
        console.log('⚠️  Índice de studentAccessCode ya existe');
      } else {
        console.error('❌ Error creando índice student:', error.message);
      }
    }

    console.log('\n✅ Migración completada exitosamente!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error en la migración:', error);
    process.exit(1);
  }
};

migrateSchoolAccessCodes();
