import express from 'express';
import { User, School } from '../models/index.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// Obtener todos los usuarios (con filtros opcionales)
router.get('/', protect, authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const { role, schoolId } = req.query;
    const where = {};

    if (role) {
      where.role = role;
    }

    if (schoolId) {
      where.schoolId = schoolId;
    } else if (req.user.role === 'school_admin') {
      where.schoolId = req.user.schoolId;
    }

    const users = await User.findAll({
      where,
      attributes: ['id', 'name', 'email', 'role', 'phone', 'schoolId', 'createdAt'],
      include: [
        {
          model: School,
          as: 'school',
          attributes: ['id', 'name']
        }
      ],
      order: [['name', 'ASC']]
    });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Obtener un usuario por ID
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: ['id', 'name', 'email', 'role', 'phone', 'schoolId', 'createdAt'],
      include: [
        {
          model: School,
          as: 'school',
          attributes: ['id', 'name']
        }
      ]
    });

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Actualizar usuario
router.put('/:id', protect, authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const { name, email, phone, role } = req.body;
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    // Verificar permisos
    if (req.user.role === 'school_admin' && user.schoolId !== req.user.schoolId) {
      return res.status(403).json({ message: 'No tienes permiso para modificar este usuario' });
    }

    user.name = name || user.name;
    user.email = email || user.email;
    user.phone = phone || user.phone;
    user.role = role || user.role;

    await user.save();

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Eliminar usuario
router.delete('/:id', protect, authorize('admin', 'school_admin'), async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    // Verificar permisos
    if (req.user.role === 'school_admin' && user.schoolId !== req.user.schoolId) {
      return res.status(403).json({ message: 'No tienes permiso para eliminar este usuario' });
    }

    await user.destroy();
    res.json({ message: 'Usuario eliminado exitosamente' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
