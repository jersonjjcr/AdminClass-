import express from 'express';
import { Certificate, User, School } from '../models/index.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// Obtener todos los certificados (con filtros)
router.get('/', protect, async (req, res) => {
  try {
    const { schoolId, studentId, type } = req.query;
    const where = {};

    // Si es school_admin, solo puede ver certificados de su colegio
    if (req.user.role === 'school_admin') {
      where.schoolId = req.user.schoolId;
    } else if (schoolId) {
      where.schoolId = schoolId;
    }

    if (studentId) {
      where.studentId = studentId;
    }

    if (type) {
      where.type = type;
    }

    const certificates = await Certificate.findAll({
      where,
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'name', 'studentCode', 'grade', 'section']
        },
        {
          model: School,
          as: 'school',
          attributes: ['id', 'name', 'code']
        },
        {
          model: User,
          as: 'issuer',
          attributes: ['id', 'name', 'role']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(certificates);
  } catch (error) {
    console.error('Error al obtener certificados:', error);
    res.status(500).json({ message: error.message });
  }
});

// Generar certificado
router.post('/generate/:type', protect, authorize('admin', 'school_admin', 'teacher'), async (req, res) => {
  try {
    const { type } = req.params;
    const { studentId, purpose, observations, startDate, endDate, reason } = req.body;

    const student = await User.findByPk(studentId, {
      include: [
        {
          model: School,
          as: 'school'
        }
      ]
    });

    if (!student) {
      return res.status(404).json({ message: 'Estudiante no encontrado' });
    }

    const certificateData = {
      type,
      studentId: student.id,
      schoolId: student.schoolId,
      issuedBy: req.user.id,
      purpose,
      observations
    };

    // Para excusas, agregar fechas y razón
    if (type === 'excusa') {
      certificateData.startDate = startDate;
      certificateData.endDate = endDate;
      certificateData.reason = reason;
    }

    const certificate = await Certificate.create(certificateData);

    // Cargar el certificado completo con relaciones
    const fullCertificate = await Certificate.findByPk(certificate.id, {
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'name', 'studentCode', 'grade', 'section', 'dateOfBirth']
        },
        {
          model: School,
          as: 'school',
          attributes: ['id', 'name', 'code', 'address', 'phone', 'email', 'principalName', 'logo']
        },
        {
          model: User,
          as: 'issuer',
          attributes: ['id', 'name', 'role']
        }
      ]
    });

    res.status(201).json(fullCertificate);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Obtener certificados de un estudiante
router.get('/student/:studentId', protect, async (req, res) => {
  try {
    const certificates = await Certificate.findAll({
      where: {
        studentId: req.params.studentId
      },
      include: [
        {
          model: School,
          as: 'school',
          attributes: ['id', 'name', 'code']
        },
        {
          model: User,
          as: 'issuer',
          attributes: ['id', 'name', 'role']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(certificates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Obtener un certificado por ID
router.get('/:id', protect, async (req, res) => {
  try {
    const certificate = await Certificate.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'name', 'studentCode', 'grade', 'section', 'dateOfBirth']
        },
        {
          model: School,
          as: 'school',
          attributes: ['id', 'name', 'code', 'address', 'phone', 'email', 'principalName', 'logo']
        },
        {
          model: User,
          as: 'issuer',
          attributes: ['id', 'name', 'role']
        }
      ]
    });

    if (!certificate) {
      return res.status(404).json({ message: 'Certificado no encontrado' });
    }

    res.json(certificate);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Obtener todos los certificados de un colegio
router.get('/school/:schoolId', protect, async (req, res) => {
  try {
    const certificates = await Certificate.findAll({
      where: {
        schoolId: req.params.schoolId
      },
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'name', 'studentCode', 'grade', 'section']
        },
        {
          model: User,
          as: 'issuer',
          attributes: ['id', 'name', 'role']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(certificates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
