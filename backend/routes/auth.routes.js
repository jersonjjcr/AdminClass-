import express from 'express';
import { body } from 'express-validator';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

// Generar JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

// Registro
router.post('/register',
  [
    body('name').notEmpty().withMessage('El nombre es requerido'),
    body('email').isEmail().withMessage('Email inválido'),
    body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
    body('role').isIn(['admin', 'school_admin', 'teacher']).withMessage('Rol inválido')
  ],
  async (req, res) => {
    try {
      const { name, email, password, role, phone, schoolId, accessCode } = req.body;

      const userExists = await User.findOne({ where: { email } });
      if (userExists) {
        return res.status(400).json({ message: 'El usuario ya existe' });
      }

      let finalSchoolId = schoolId;

      // Rechazar estudiantes
      if (role === 'student') {
        return res.status(403).json({ message: 'El registro de estudiantes no está permitido' });
      }

      // Si es profesor, verificar código de acceso
      if (role === 'teacher' && accessCode) {
        const { School } = await import('../models/index.js');
        const school = await School.findOne({
          where: {
            [role === 'teacher' ? 'teacherAccessCode' : 'studentAccessCode']: accessCode
          }
        });

        if (!school) {
          return res.status(400).json({ message: 'Código de acceso inválido' });
        }

        if (school.subscriptionStatus !== 'active') {
          return res.status(403).json({ message: 'La suscripción del colegio no está activa' });
        }

        if (school.accessCodeExpiry && new Date() > new Date(school.accessCodeExpiry)) {
          return res.status(403).json({ message: 'El código de acceso ha expirado' });
        }

        finalSchoolId = school.id;
      }

      const user = await User.create({
        name,
        email,
        password,
        role,
        phone,
        schoolId: finalSchoolId
      });

      res.status(201).json({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        schoolId: user.schoolId,
        token: generateToken(user.id)
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      schoolId: user.schoolId,
      token: generateToken(user.id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
