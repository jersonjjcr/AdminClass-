import { sequelize } from '../config/database.js';
import bcrypt from 'bcryptjs';
import { generateShortAccessCode, calculateExpiryDate } from '../utils/accessCodes.js';

async function createTestSchool() {
  try {
    console.log('🏫 Creando colegio de prueba...\n');

    // 1. Crear el colegio
    const [schoolResult] = await sequelize.query(`
      INSERT INTO schools (
        name, 
        code, 
        address, 
        phone, 
        email, 
        principalName,
        subscriptionStatus,
        subscriptionPlan,
        subscriptionStartDate,
        subscriptionEndDate,
        subscriptionAmount,
        teacherAccessCode,
        studentAccessCode,
        accessCodeExpiry,
        currentAcademicYear,
        currentPeriod,
        createdAt,
        updatedAt
      ) VALUES (
        'Colegio San José',
        'CSJ001',
        'Calle Principal #123',
        '555-1234',
        'contacto@sanjose.edu',
        'María González',
        'active',
        'school_annual',
        NOW(),
        DATE_ADD(NOW(), INTERVAL 1 YEAR),
        10.00,
        ?,
        ?,
        ?,
        YEAR(NOW()),
        1,
        NOW(),
        NOW()
      )
    `, {
      replacements: [
        generateShortAccessCode('teacher'),
        generateShortAccessCode('student'),
        calculateExpiryDate(12)
      ]
    });

    const schoolId = schoolResult;
    console.log(`✅ Colegio creado con ID: ${schoolId}`);

    // 2. Crear un administrador del colegio
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const [adminResult] = await sequelize.query(`
      INSERT INTO users (
        name,
        email,
        password,
        role,
        schoolId,
        createdAt,
        updatedAt
      ) VALUES (
        'Admin San José',
        'admin@sanjo.edu',
        ?,
        'school_admin',
        ?,
        NOW(),
        NOW()
      )
    `, {
      replacements: [hashedPassword, schoolId]
    });

    console.log(`✅ Administrador creado con email: admin@sanjo.edu`);
    console.log(`   Contraseña: admin123`);

    // 3. Actualizar el adminId del colegio
    await sequelize.query(`
      UPDATE schools 
      SET adminId = ?
      WHERE id = ?
    `, {
      replacements: [adminResult, schoolId]
    });

    console.log(`✅ AdminId actualizado en el colegio`);

    // 4. Obtener y mostrar los códigos de acceso
    const [schools] = await sequelize.query(`
      SELECT 
        id,
        name,
        code,
        teacherAccessCode,
        studentAccessCode,
        accessCodeExpiry
      FROM schools 
      WHERE id = ?
    `, {
      replacements: [schoolId]
    });

    const school = schools[0];
    
    console.log('\n📋 Información del colegio:');
    console.log('─────────────────────────────────');
    console.log(`Nombre: ${school.name}`);
    console.log(`Código: ${school.code}`);
    console.log(`\n🔑 Códigos de acceso:`);
    console.log(`Profesores: ${school.teacherAccessCode}`);
    console.log(`Estudiantes: ${school.studentAccessCode}`);
    console.log(`Expira: ${new Date(school.accessCodeExpiry).toLocaleDateString()}`);
    console.log('\n👤 Credenciales de administrador:');
    console.log('Email: admin@sanjo.edu');
    console.log('Contraseña: admin123');
    console.log('─────────────────────────────────');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createTestSchool();
