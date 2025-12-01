import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const GradeReport = sequelize.define('GradeReport', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  studentId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  subjectId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  schoolId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  // Periodo 1
  period1Grade: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  period1Observations: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  period1Attendance: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  // Periodo 2
  period2Grade: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  period2Observations: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  period2Attendance: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  // Periodo 3
  period3Grade: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  period3Observations: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  period3Attendance: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  // Periodo 4
  period4Grade: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  period4Observations: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  period4Attendance: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  // Nota final (promedio de los 4 periodos)
  finalGrade: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  finalObservations: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'grade_reports',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['studentId', 'subjectId', 'year']
    }
  ],
  hooks: {
    beforeSave: async (gradeReport) => {
      // Calcular nota final automáticamente
      const grades = [
        gradeReport.period1Grade,
        gradeReport.period2Grade,
        gradeReport.period3Grade,
        gradeReport.period4Grade
      ].filter(grade => grade !== null && grade !== undefined);
      
      if (grades.length > 0) {
        const sum = grades.reduce((acc, grade) => acc + parseFloat(grade), 0);
        gradeReport.finalGrade = (sum / grades.length).toFixed(2);
      }
    }
  }
});

export default GradeReport;
