import { sequelize } from '../config/database.js';

async function createAccessCodeIndexes() {
  try {
    console.log('🔧 Creando índices únicos para códigos de acceso...\n');

    // Crear índice único para teacherAccessCode
    await sequelize.query(`
      CREATE UNIQUE INDEX teacherAccessCode 
      ON schools(teacherAccessCode)
    `);
    console.log('✅ Índice único creado: teacherAccessCode');

    // Crear índice único para studentAccessCode
    await sequelize.query(`
      CREATE UNIQUE INDEX studentAccessCode 
      ON schools(studentAccessCode)
    `);
    console.log('✅ Índice único creado: studentAccessCode');

    // Verificar índices totales
    const [indexes] = await sequelize.query(`
      SHOW INDEX FROM schools
    `);
    
    console.log(`\n📊 Total de índices en la tabla schools: ${indexes.length}`);
    console.log('\n📋 Lista de índices:');
    const uniqueIndexes = [...new Set(indexes.map(idx => idx.Key_name))];
    uniqueIndexes.forEach(idx => {
      const isUnique = indexes.find(i => i.Key_name === idx).Non_unique === 0;
      console.log(`  - ${idx} ${isUnique ? '[UNIQUE]' : ''}`);
    });

    console.log('\n✅ Migración completada exitosamente!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createAccessCodeIndexes();
