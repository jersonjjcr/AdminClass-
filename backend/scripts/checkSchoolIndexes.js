import { sequelize } from '../config/database.js';

const checkSchoolIndexes = async () => {
  try {
    console.log('🔍 Verificando índices de la tabla schools...\n');

    const [results] = await sequelize.query(`
      SHOW INDEX FROM schools;
    `);

    console.log('📋 Índices actuales:\n');
    results.forEach(index => {
      console.log(`  - ${index.Key_name} (${index.Column_name}) ${index.Non_unique ? '' : '[UNIQUE]'}`);
    });

    console.log(`\n📊 Total de índices: ${new Set(results.map(r => r.Key_name)).size}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

checkSchoolIndexes();
