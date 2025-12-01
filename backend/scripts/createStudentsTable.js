import { sequelize } from '../config/database.js';

async function createStudentsTable() {
  try {
    console.log('📚 Creando tabla de estudiantes...\n');

    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        studentCode VARCHAR(50) NOT NULL,
        name VARCHAR(200) NOT NULL,
        email VARCHAR(100) NULL,
        grade INT NOT NULL,
        section VARCHAR(10) NULL,
        schoolId INT NOT NULL,
        phone VARCHAR(20) NULL,
        address TEXT NULL,
        birthDate DATE NULL,
        parentName VARCHAR(200) NULL,
        parentPhone VARCHAR(20) NULL,
        parentEmail VARCHAR(100) NULL,
        status ENUM('active', 'inactive', 'graduated') DEFAULT 'active',
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_student_code_school (studentCode, schoolId),
        KEY idx_schoolId (schoolId),
        KEY idx_grade_section (grade, section),
        FOREIGN KEY (schoolId) REFERENCES schools(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    console.log('✅ Tabla students creada exitosamente');

    // Verificar la tabla
    const [tables] = await sequelize.query(`SHOW TABLES LIKE 'students'`);
    console.log(`\n📋 Tabla verificada: ${tables.length > 0 ? 'students existe' : 'Error'}`);

    // Mostrar estructura
    const [columns] = await sequelize.query(`DESCRIBE students`);
    console.log('\n📊 Estructura de la tabla students:');
    columns.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type}) ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'}`);
    });

    console.log('\n✅ Migración completada exitosamente!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createStudentsTable();
