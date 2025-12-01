import express from 'express';
import { User, School } from '../models/index.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// Obtener todos los profesores
router.get('/', protect, async (req, res) => {
  try {
    const { schoolId } = req.query;
    const where = { role: 'teacher' };

    // Si el usuario es school_admin, solo puede ver profesores de su colegio
    if (req.user.role === 'school_admin') {
      where.schoolId = req.user.schoolId;
    } else if (schoolId) {
      where.schoolId = schoolId;
    }

    const teachers = await User.findAll({
      where,
      attributes: ['id', 'name', 'email', 'phone', 'schoolId', 'createdAt'],
      include: [
        {
          model: School,
          as: 'school',
          attributes: ['id', 'name']
        }
      ],
      order: [['name', 'ASC']]
    });

    res.json(teachers);
  } catch (error) {
    console.error('Error al obtener profesores:', error);
    res.status(500).json({ message: error.message });
  }
});

// Obtener un profesor por ID
router.get('/:id', protect, async (req, res) => {
  try {
    const teacher = await User.findOne({
      where: { 
        id: req.params.id,
        role: 'teacher'
      },
      attributes: ['id', 'name', 'email', 'phone', 'schoolId', 'createdAt'],
      include: [
        {
          model: School,
          as: 'school',
          attributes: ['id', 'name']
        }
      ]
    });

    if (!teacher) {
      return res.status(404).json({ message: 'Profesor no encontrado' });
    }

    // Verificar permisos
    if (req.user.role === 'school_admin' && teacher.schoolId !== req.user.schoolId) {
      return res.status(403).json({ message: 'No tienes permiso para ver este profesor' });
    }

    res.json(teacher);
  } catch (error) {
    console.error('Error al obtener profesor:', error);
    res.status(500).json({ message: error.message });
  }
});

// Crear un nuevo profesor
router.post('/', protect, authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const { name, email, password, phone, schoolId } = req.body;

    // Validar que el email no exista
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'El email ya está registrado' });
    }

    // Si es school_admin, usar su schoolId
    const finalSchoolId = req.user.role === 'school_admin' ? req.user.schoolId : schoolId;

    const teacher = await User.create({
      name,
      email,
      password, // Se hasheará automáticamente en el modelo
      phone,
      role: 'teacher',
      schoolId: finalSchoolId
    });

    res.status(201).json({
      id: teacher.id,
      name: teacher.name,
      email: teacher.email,
      phone: teacher.phone,
      role: teacher.role,
      schoolId: teacher.schoolId
    });
  } catch (error) {
    console.error('Error al crear profesor:', error);
    res.status(500).json({ message: error.message });
  }
});

// Actualizar un profesor
router.put('/:id', protect, authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    
    const teacher = await User.findOne({
      where: { 
        id: req.params.id,
        role: 'teacher'
      }
    });

    if (!teacher) {
      return res.status(404).json({ message: 'Profesor no encontrado' });
    }

    // Verificar permisos
    if (req.user.role === 'school_admin' && teacher.schoolId !== req.user.schoolId) {
      return res.status(403).json({ message: 'No tienes permiso para modificar este profesor' });
    }

    teacher.name = name || teacher.name;
    teacher.email = email || teacher.email;
    teacher.phone = phone || teacher.phone;

    await teacher.save();

    res.json({
      id: teacher.id,
      name: teacher.name,
      email: teacher.email,
      phone: teacher.phone,
      role: teacher.role
    });
  } catch (error) {
    console.error('Error al actualizar profesor:', error);
    res.status(500).json({ message: error.message });
  }
});

// Eliminar un profesor
router.delete('/:id', protect, authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const teacher = await User.findOne({
      where: { 
        id: req.params.id,
        role: 'teacher'
      }
    });

    if (!teacher) {
      return res.status(404).json({ message: 'Profesor no encontrado' });
    }

    // Verificar permisos
    if (req.user.role === 'school_admin' && teacher.schoolId !== req.user.schoolId) {
      return res.status(403).json({ message: 'No tienes permiso para eliminar este profesor' });
    }

    await teacher.destroy();
    res.json({ message: 'Profesor eliminado exitosamente' });
  } catch (error) {
    console.error('Error al eliminar profesor:', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;
