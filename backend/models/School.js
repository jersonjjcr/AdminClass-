import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const School = sequelize.define('School', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  code: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: true,
    validate: {
      isEmail: true
    }
  },
  principalName: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  logo: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // Información de suscripción del colegio
  subscriptionStatus: {
    type: DataTypes.ENUM('active', 'inactive', 'expired'),
    defaultValue: 'inactive'
  },
  subscriptionPlan: {
    type: DataTypes.ENUM('free', 'school_annual'),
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
  // ID del administrador del colegio
  adminId: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  // Códigos de acceso para registro
  teacherAccessCode: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  studentAccessCode: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  accessCodeExpiry: {
    type: DataTypes.DATE,
    allowNull: true
  },
  // Configuración del año académico actual
  currentAcademicYear: {
    type: DataTypes.INTEGER,
    defaultValue: new Date().getFullYear()
  },
  currentPeriod: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  }
}, {
  tableName: 'schools',
  timestamps: true
});

export default School;
