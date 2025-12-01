import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import bcrypt from 'bcryptjs';

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('admin', 'school_admin', 'teacher', 'student'),
    defaultValue: 'student'
  },
  schoolId: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  // Campos para suscripción individual
  subscriptionStatus: {
    type: DataTypes.ENUM('active', 'inactive', 'expired'),
    defaultValue: 'inactive'
  },
  subscriptionPlan: {
    type: DataTypes.ENUM('free', 'teacher_annual'),
    defaultValue: 'free'
  },
  subscriptionStartDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  subscriptionEndDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  subscriptionAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 10.00
  },
  // Campos adicionales para estudiantes
  studentCode: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  grade: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  section: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  dateOfBirth: {
    type: DataTypes.DATE,
    allowNull: true
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  parentName: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  parentPhone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  parentEmail: {
    type: DataTypes.STRING(100),
    allowNull: true
  }
}, {
  tableName: 'users',
  timestamps: true,
  hooks: {
    beforeCreate: async (user) => {
      if (user.password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    },
    beforeUpdate: async (user) => {
      if (user.changed('password')) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    }
  }
});

// Método para comparar contraseñas
User.prototype.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default User;
