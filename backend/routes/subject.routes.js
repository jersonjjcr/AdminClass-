import express from 'express';
import { Subject, User, School } from '../models/index.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// Crear materia
router.post('/', protect, authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const { name, code, description, grade, section, teacherId, schoolId } = req.body;

    // Determinar el schoolId a usar
    const targetSchoolId = schoolId || req.user.schoolId;

    if (!targetSchoolId) {
      return res.status(400).json({ message: 'Se requiere un ID de colegio' });
    }

    // Verificar que el código no exista en el mismo colegio
    const existingSubject = await Subject.findOne({
      where: {
        code: code,
        schoolId: targetSchoolId
      }
    });

    if (existingSubject) {
      return res.status(400).json({ message: 'El código de materia ya existe en este colegio' });
    }

    // Si hay profesor asignado, verificar que exista
    if (teacherId) {
      const teacher = await User.findOne({
        where: {
          id: teacherId,
          role: 'teacher',
          schoolId: targetSchoolId
        }
      });

      if (!teacher) {
        return res.status(404).json({ message: 'Profesor no encontrado' });
      }
    }

    const subject = await Subject.create({
      name,
      code,
      description,
      grade,
      section,
      teacherId,
      schoolId: targetSchoolId
    });

    // Cargar la materia con relaciones
    const fullSubject = await Subject.findByPk(subject.id, {
      include: [
        {
          model: User,
          as: 'teacher',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.status(201).json(fullSubject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Obtener todas las materias del colegio
router.get('/', protect, async (req, res) => {
  try {
    const { grade, section } = req.query;
    
    const where = {
      schoolId: req.user.schoolId
    };

    if (grade) where.grade = grade;
    if (section) where.section = section;

    const subjects = await Subject.findAll({
      where,
      include: [
        {
          model: User,
          as: 'teacher',
          attributes: ['id', 'name', 'email', 'phone']
        }
      ],
      order: [['grade', 'ASC'], ['name', 'ASC']]
    });

    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Obtener una materia por ID
router.get('/:id', protect, async (req, res) => {
  try {
    const subject = await Subject.findOne({
      where: {
        id: req.params.id,
        schoolId: req.user.schoolId
      },
      include: [
        {
          model: User,
          as: 'teacher',
          attributes: ['id', 'name', 'email', 'phone']
        }
      ]
    });

    if (!subject) {
      return res.status(404).json({ message: 'Materia no encontrada' });
    }

    res.json(subject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Actualizar materia
router.put('/:id', protect, authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const subject = await Subject.findOne({
      where: {
        id: req.params.id,
        schoolId: req.user.schoolId
      }
    });

    if (!subject) {
      return res.status(404).json({ message: 'Materia no encontrada' });
    }

    // Si se está cambiando el código, verificar que no exista
    if (req.body.code && req.body.code !== subject.code) {
      const existingSubject = await Subject.findOne({
        where: {
          code: req.body.code,
          schoolId: req.user.schoolId
        }
      });

      if (existingSubject) {
        return res.status(400).json({ message: 'El código de materia ya existe' });
      }
    }

    // Si se está asignando un profesor, verificar que exista
    if (req.body.teacherId) {
      const teacher = await User.findOne({
        where: {
          id: req.body.teacherId,
          role: 'teacher',
          schoolId: req.user.schoolId
        }
      });

      if (!teacher) {
        return res.status(404).json({ message: 'Profesor no encontrado' });
      }
    }

    await subject.update(req.body);

    const updatedSubject = await Subject.findByPk(subject.id, {
      include: [
        {
          model: User,
          as: 'teacher',
          attributes: ['id', 'name', 'email', 'phone']
        }
      ]
    });

    res.json(updatedSubject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Eliminar materia
router.delete('/:id', protect, authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const subject = await Subject.findOne({
      where: {
        id: req.params.id,
        schoolId: req.user.schoolId
      }
    });

    if (!subject) {
      return res.status(404).json({ message: 'Materia no encontrada' });
    }

    await subject.destroy();
    res.json({ message: 'Materia eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Obtener estudiantes de una materia
router.get('/:id/students', protect, async (req, res) => {
  try {
    const subject = await Subject.findOne({
      where: {
        id: req.params.id,
        schoolId: req.user.schoolId
      }
    });

    if (!subject) {
      return res.status(404).json({ message: 'Materia no encontrada' });
    }

    const students = await User.findAll({
      where: {
        schoolId: req.user.schoolId,
        role: 'student',
        grade: subject.grade,
        section: subject.section || null
      },
      attributes: ['id', 'name', 'studentCode', 'email', 'grade', 'section'],
      order: [['name', 'ASC']]
    });

    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Obtener grados únicos del colegio
router.get('/school/grades', protect, async (req, res) => {
  try {
    const students = await User.findAll({
      where: {
        schoolId: req.user.schoolId,
        role: 'student'
      },
      attributes: ['grade'],
      group: ['grade'],
      order: [['grade', 'ASC']]
    });

    const grades = students.map(s => s.grade).filter(g => g);
    res.json(grades);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
