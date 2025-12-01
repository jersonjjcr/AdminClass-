import express from 'express';
import { User, School } from '../models/index.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { ensureSchoolContext, addSchoolFilter } from '../middleware/workspace.middleware.js';

const router = express.Router();

// Aplicar middleware de workspace a todas las rutas
router.use(protect, ensureSchoolContext, addSchoolFilter);

// Crear estudiante
router.post('/', authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      studentCode,
      grade,
      section,
      dateOfBirth,
      address,
      phone,
      parentName,
      parentPhone,
      parentEmail
    } = req.body;

    // Determinar el schoolId a usar
    const targetSchoolId = req.workspaceSchoolId || req.user.schoolId;
    
    if (!targetSchoolId) {
      return res.status(400).json({ message: 'Se requiere un contexto de colegio' });
    }

    // Verificar si el email ya existe
    const emailExists = await User.findOne({ where: { email } });
    if (emailExists) {
      return res.status(400).json({ message: 'El email ya está registrado' });
    }

    // Verificar si el código de estudiante ya existe en el colegio
    if (studentCode) {
      const codeExists = await User.findOne({
        where: {
          studentCode,
          schoolId: targetSchoolId
        }
      });
      if (codeExists) {
        return res.status(400).json({ message: 'El código de estudiante ya existe' });
      }
    }

    const student = await User.create({
      name,
      email,
      password,
      role: 'student',
      studentCode,
      grade,
      section,
      dateOfBirth,
      address,
      phone,
      parentName,
      parentPhone,
      parentEmail,
      schoolId: targetSchoolId
    });

    // No devolver la contraseña
    const studentData = student.toJSON();
    delete studentData.password;

    res.status(201).json(studentData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Obtener todos los estudiantes del colegio
router.get('/', async (req, res) => {
  try {
    const { grade, section, search } = req.query;
    
    const where = {
      ...req.schoolFilter,
      role: 'student'
    };

    if (grade) where.grade = grade;
    if (section) where.section = section;

    const { Op } = await import('sequelize');
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { studentCode: { [Op.like]: `%${search}%` } }
      ];
    }

    const students = await User.findAll({
      where,
      attributes: { exclude: ['password'] },
      order: [['grade', 'ASC'], ['section', 'ASC'], ['name', 'ASC']]
    });

    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Obtener un estudiante por ID
router.get('/:id', protect, async (req, res) => {
  try {
    const student = await User.findOne({
      where: {
        id: req.params.id,
        schoolId: req.user.schoolId,
        role: 'student'
      },
      attributes: { exclude: ['password'] }
    });

    if (!student) {
      return res.status(404).json({ message: 'Estudiante no encontrado' });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Actualizar estudiante
router.put('/:id', protect, authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const student = await User.findOne({
      where: {
        id: req.params.id,
        schoolId: req.user.schoolId,
        role: 'student'
      }
    });

    if (!student) {
      return res.status(404).json({ message: 'Estudiante no encontrado' });
    }

    // Si se está cambiando el email, verificar que no exista
    if (req.body.email && req.body.email !== student.email) {
      const emailExists = await User.findOne({ where: { email: req.body.email } });
      if (emailExists) {
        return res.status(400).json({ message: 'El email ya está registrado' });
      }
    }

    // Si se está cambiando el código, verificar que no exista
    if (req.body.studentCode && req.body.studentCode !== student.studentCode) {
      const codeExists = await User.findOne({
        where: {
          studentCode: req.body.studentCode,
          schoolId: req.user.schoolId
        }
      });
      if (codeExists) {
        return res.status(400).json({ message: 'El código de estudiante ya existe' });
      }
    }

    await student.update(req.body);

    const updatedStudent = student.toJSON();
    delete updatedStudent.password;

    res.json(updatedStudent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Eliminar estudiante
router.delete('/:id', protect, authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const student = await User.findOne({
      where: {
        id: req.params.id,
        schoolId: req.user.schoolId,
        role: 'student'
      }
    });

    if (!student) {
      return res.status(404).json({ message: 'Estudiante no encontrado' });
    }

    await student.destroy();
    res.json({ message: 'Estudiante eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Importación masiva de estudiantes
router.post('/bulk-import', protect, authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const { students } = req.body;

    const results = [];

    for (const studentData of students) {
      try {
        // Verificar si el email ya existe
        const emailExists = await User.findOne({ where: { email: studentData.email } });
        if (emailExists) {
          results.push({
            ...studentData,
            success: false,
            message: 'Email ya registrado'
          });
          continue;
        }

        // Verificar si el código ya existe
        if (studentData.studentCode) {
          const codeExists = await User.findOne({
            where: {
              studentCode: studentData.studentCode,
              schoolId: req.user.schoolId
            }
          });
          if (codeExists) {
            results.push({
              ...studentData,
              success: false,
              message: 'Código de estudiante ya existe'
            });
            continue;
          }
        }

        await User.create({
          ...studentData,
          role: 'student',
          schoolId: req.user.schoolId,
          password: studentData.password || '123456' // Contraseña por defecto
        });

        results.push({
          ...studentData,
          success: true,
          message: 'Estudiante creado exitosamente'
        });
      } catch (error) {
        results.push({
          ...studentData,
          success: false,
          message: error.message
        });
      }
    }

    res.json({ results });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
