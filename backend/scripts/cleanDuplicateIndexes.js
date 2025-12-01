import { sequelize } from '../config/database.js';

const cleanDuplicateIndexes = async () => {
  try {
    console.log('🧹 Limpiando índices duplicados de la tabla schools...\n');

    // Eliminar índices duplicados de 'code' (mantener solo 'code')
    for (let i = 2; i <= 57; i++) {
      try {
        await sequelize.query(`DROP INDEX code_${i} ON schools;`);
        console.log(`✅ Eliminado índice duplicado: code_${i}`);
      } catch (error) {
        // Ignorar si el índice no existe
      }
    }

    // Eliminar índices duplicados de teacherAccessCode y studentAccessCode
    try {
      await sequelize.query(`DROP INDEX teacherAccessCode_2 ON schools;`);
      console.log(`✅ Eliminado índice duplicado: teacherAccessCode_2`);
    } catch (error) {}

    try {
      await sequelize.query(`DROP INDEX studentAccessCode_2 ON schools;`);
      console.log(`✅ Eliminado índice duplicado: studentAccessCode_2`);
    } catch (error) {}

    try {
      await sequelize.query(`DROP INDEX teacherAccessCode_3 ON schools;`);
      console.log(`✅ Eliminado índice duplicado: teacherAccessCode_3`);
    } catch (error) {}

    console.log('\n✅ Limpieza completada!');
    
    // Verificar índices restantes
    const [results] = await sequelize.query(`SHOW INDEX FROM schools;`);
    console.log(`\n📊 Índices restantes: ${new Set(results.map(r => r.Key_name)).size}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

cleanDuplicateIndexes();
