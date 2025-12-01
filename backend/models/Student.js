import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Student = sequelize.define('Student', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  studentCode: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: true,
    validate: {
      isEmail: true
    }
  },
  grade: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  section: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  schoolId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'schools',
      key: 'id'
    }
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  birthDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  parentName: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  parentPhone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  parentEmail: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'graduated'),
    defaultValue: 'active'
  }
}, {
  tableName: 'students',
  timestamps: true,
  indexes: [
    {
      unique: false,
      fields: ['schoolId']
    },
    {
      unique: false,
      fields: ['grade', 'section']
    },
    {
      unique: true,
      fields: ['studentCode', 'schoolId']
    }
  ]
});

export default Student;
