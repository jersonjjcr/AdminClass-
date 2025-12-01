import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Certificate = sequelize.define('Certificate', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  certificateNumber: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  type: {
    type: DataTypes.ENUM('estudio', 'excusa', 'buena_conducta', 'asistencia'),
    allowNull: false
  },
  studentId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  schoolId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  issuedDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  validUntil: {
    type: DataTypes.DATE,
    allowNull: true
  },
  purpose: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  observations: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  issuedBy: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  // Para excusas médicas
  startDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  endDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'certificates',
  timestamps: true,
  hooks: {
    beforeCreate: async (certificate) => {
      // Generar número de certificado automáticamente
      if (!certificate.certificateNumber) {
        const year = new Date().getFullYear();
        const type = certificate.type.toUpperCase();
        
        // Buscar el último certificado del mismo tipo y año
        const { Op } = await import('sequelize');
        const lastCert = await Certificate.findOne({
          where: {
            type: certificate.type,
            certificateNumber: {
              [Op.like]: `${type}-${year}-%`
            }
          },
          order: [['id', 'DESC']]
        });
        
        let nextNumber = 1;
        if (lastCert) {
          const lastNumber = parseInt(lastCert.certificateNumber.split('-')[2]);
          nextNumber = lastNumber + 1;
        }
        
        certificate.certificateNumber = `${type}-${year}-${nextNumber.toString().padStart(6, '0')}`;
      }
    }
  }
});

export default Certificate;
