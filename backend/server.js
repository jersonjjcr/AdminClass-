import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/database.js';
import './models/index.js'; // Cargar modelos y relaciones
import authRoutes from './routes/auth.routes.js';
import schoolRoutes from './routes/school.routes.js';
import subjectRoutes from './routes/subject.routes.js';
import studentRoutes from './routes/student.routes.js';
import gradesRoutes from './routes/grades.routes.js';
import certificateRoutes from './routes/certificate.routes.js';
import userRoutes from './routes/user.routes.js';
import teacherRoutes from './routes/teacher.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Conectar a la base de datos
await connectDB();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Aumentar límite para archivos Excel en base64
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/schools', schoolRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/grades', gradesRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/users', userRoutes);
app.use('/api/teachers', teacherRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ message: 'API de AdminClass funcionando correctamente' });
});

// Manejo de errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Error interno del servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});
