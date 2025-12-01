import { Sequelize } from 'sequelize';
import mysql2 from 'mysql2/promise';

// Función para crear la base de datos si no existe
const createDatabaseIfNotExists = async () => {
  try {
    const connection = await mysql2.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'adminclass'}\``);
    console.log('✅ Base de datos verificada/creada');
    await connection.end();
  } catch (error) {
    console.error('❌ Error al crear la base de datos:', error.message);
    throw error;
  }
};

const sequelize = new Sequelize(
  process.env.DB_NAME || 'adminclass',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

const connectDB = async () => {
  try {
    // Primero crear la base de datos si no existe
    await createDatabaseIfNotExists();
    
    // Luego conectar con Sequelize
    await sequelize.authenticate();
    console.log('✅ MySQL conectado correctamente');
    
    // No sincronizar automáticamente para evitar problemas con índices
    // Las migraciones se manejan manualmente con scripts
    console.log('✅ Base de datos lista (sin sync automático)');
  } catch (error) {
    console.error('❌ Error al conectar MySQL:', error.message);
    process.exit(1);
  }
};

export { sequelize, connectDB };
export default connectDB;
