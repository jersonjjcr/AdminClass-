import express from 'express';
import { School, User, Subject } from '../models/index.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { generateShortAccessCode, calculateExpiryDate } from '../utils/accessCodes.js';

const router = express.Router();

// Crear colegio (con suscripción)
router.post('/', async (req, res) => {
  try {
    const { name, code, address, phone, email, principalName, adminData } = req.body;

    // Verificar si el código ya existe
    const schoolExists = await School.findOne({ where: { code } });
    if (schoolExists) {
      return res.status(400).json({ message: 'El código del colegio ya existe' });
    }

    // Verificar si el email del admin ya existe
    const adminExists = await User.findOne({ where: { email: adminData.email } });
    if (adminExists) {
      return res.status(400).json({ message: 'El email del administrador ya existe' });
    }

    // Crear usuario administrador del colegio
    const admin = await User.create({
      name: adminData.name,
      email: adminData.email,
      password: adminData.password,
      role: 'school_admin',
      phone: adminData.phone,
      subscriptionStatus: 'active',
      subscriptionPlan: 'teacher_annual',
      subscriptionAmount: 10.00,
      subscriptionStartDate: new Date(),
      subscriptionEndDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 año
    });

    // Generar código de acceso único para profesores
    let teacherCode = generateShortAccessCode('teacher');
    
    // Asegurar que el código sea único
    let existingTeacher = await School.findOne({ where: { teacherAccessCode: teacherCode } });
    while (existingTeacher) {
      teacherCode = generateShortAccessCode('teacher');
      existingTeacher = await School.findOne({ where: { teacherAccessCode: teacherCode } });
    }

    // Crear colegio
    const school = await School.create({
      name,
      code,
      address,
      phone,
      email,
      principalName,
      adminId: admin.id,
      subscriptionStatus: 'active',
      subscriptionPlan: 'school_annual',
      subscriptionStartDate: new Date(),
      subscriptionEndDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      subscriptionAmount: 10.00,
      teacherAccessCode: teacherCode,
      studentAccessCode: null,
      accessCodeExpiry: calculateExpiryDate(12),
      currentAcademicYear: new Date().getFullYear(),
      currentPeriod: 1
    });

    // Actualizar usuario con referencia al colegio
    admin.schoolId = school.id;
    await admin.save();

    res.status(201).json({
      school,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Obtener todos los colegios (solo admin global)
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const schools = await School.findAll({
      include: [
        {
          model: User,
          as: 'admin',
          attributes: ['id', 'name', 'email', 'phone']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(schools);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Obtener un colegio
router.get('/:id', protect, async (req, res) => {
  try {
    const school = await School.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'admin',
          attributes: ['id', 'name', 'email', 'phone']
        }
      ]
    });

    if (!school) {
      return res.status(404).json({ message: 'Colegio no encontrado' });
    }

    res.json(school);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Actualizar colegio
router.put('/:id', protect, authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const school = await School.findByPk(req.params.id);

    if (!school) {
      return res.status(404).json({ message: 'Colegio no encontrado' });
    }

    // Si no es admin global, verificar que sea el admin del colegio
    if (req.user.role === 'school_admin' && school.adminId !== req.user.id) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    await school.update(req.body);
    res.json(school);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Eliminar colegio (solo admin global)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const school = await School.findByPk(req.params.id);

    if (!school) {
      return res.status(404).json({ message: 'Colegio no encontrado' });
    }

    await school.destroy();
    res.json({ message: 'Colegio eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Renovar suscripción
router.post('/:id/renew-subscription', protect, authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const school = await School.findByPk(req.params.id);

    if (!school) {
      return res.status(404).json({ message: 'Colegio no encontrado' });
    }

    const newEndDate = new Date(school.subscriptionEndDate);
    newEndDate.setFullYear(newEndDate.getFullYear() + 1);

    await school.update({
      subscriptionStatus: 'active',
      subscriptionEndDate: newEndDate
    });

    res.json({
      message: 'Suscripción renovada exitosamente',
      school
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Obtener estadísticas del colegio
router.get('/:id/stats', protect, async (req, res) => {
  try {
    const school = await School.findByPk(req.params.id);

    if (!school) {
      return res.status(404).json({ message: 'Colegio no encontrado' });
    }

    const totalStudents = await User.count({
      where: { schoolId: req.params.id, role: 'student' }
    });

    const totalTeachers = await User.count({
      where: { schoolId: req.params.id, role: 'teacher' }
    });

    const totalSubjects = await Subject.count({
      where: { schoolId: req.params.id }
    });

    res.json({
      school,
      stats: {
        totalStudents,
        totalTeachers,
        totalSubjects
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Regenerar código de acceso
router.post('/:id/regenerate-code', protect, authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const { type } = req.body; // 'teacher' o 'student'
    const school = await School.findByPk(req.params.id);

    if (!school) {
      return res.status(404).json({ message: 'Colegio no encontrado' });
    }

    // Verificar permisos
    if (req.user.role === 'school_admin' && school.adminId !== req.user.id) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    // Generar nuevo código único
    let newCode = generateShortAccessCode('teacher');
    
    let existing = await School.findOne({ where: { teacherAccessCode: newCode } });
    while (existing) {
      newCode = generateShortAccessCode('teacher');
      existing = await School.findOne({ where: { teacherAccessCode: newCode } });
    }

    await school.update({
      teacherAccessCode: newCode,
      accessCodeExpiry: calculateExpiryDate(12)
    });

    res.json({
      message: 'Código de profesores regenerado exitosamente',
      code: newCode,
      expiresAt: school.accessCodeExpiry
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Obtener códigos de acceso del colegio
router.get('/:id/access-codes', protect, authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const school = await School.findByPk(req.params.id);

    if (!school) {
      return res.status(404).json({ message: 'Colegio no encontrado' });
    }

    // Verificar permisos
    if (req.user.role === 'school_admin' && school.adminId !== req.user.id) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    res.json({
      teacherAccessCode: school.teacherAccessCode,
      studentAccessCode: null,
      expiresAt: school.accessCodeExpiry,
      isExpired: school.accessCodeExpiry && new Date() > new Date(school.accessCodeExpiry)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Verificar código de acceso (público para registro)
router.post('/verify-access-code', async (req, res) => {
  try {
    const { accessCode } = req.body;

    if (!accessCode) {
      return res.status(400).json({ message: 'Código de acceso requerido' });
    }

    // Buscar colegio por código de profesor
    const school = await School.findOne({
      where: {
        teacherAccessCode: accessCode
      }
    });

    if (!school) {
      return res.status(404).json({ 
        message: 'Código de acceso inválido',
        valid: false 
      });
    }

    // Verificar si la suscripción está activa
    if (school.subscriptionStatus !== 'active') {
      return res.status(403).json({ 
        message: 'La suscripción del colegio no está activa',
        valid: false 
      });
    }

    // Verificar si el código ha expirado
    if (school.accessCodeExpiry && new Date() > new Date(school.accessCodeExpiry)) {
      return res.status(403).json({ 
        message: 'El código de acceso ha expirado',
        valid: false 
      });
    }

    // Solo códigos de profesores son válidos
    res.json({
      valid: true,
      schoolId: school.id,
      schoolName: school.name,
      role: 'teacher',
      message: 'Código válido'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Actualizar año académico y periodo actual
router.put('/:id/academic-period', protect, authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const { currentAcademicYear, currentPeriod } = req.body;
    const school = await School.findByPk(req.params.id);

    if (!school) {
      return res.status(404).json({ message: 'Colegio no encontrado' });
    }

    // Verificar permisos
    if (req.user.role === 'school_admin' && school.adminId !== req.user.id) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    await school.update({
      currentAcademicYear: currentAcademicYear || school.currentAcademicYear,
      currentPeriod: currentPeriod || school.currentPeriod
    });

    res.json({
      message: 'Periodo académico actualizado',
      school
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
