import User from './User.js';
import School from './School.js';
import Subject from './Subject.js';
import Period from './Period.js';
import GradeReport from './GradeReport.js';
import Certificate from './Certificate.js';
import Student from './Student.js';

// Definir relaciones

// School - User (Admin)
School.belongsTo(User, { as: 'admin', foreignKey: 'adminId' });
User.hasOne(School, { as: 'managedSchool', foreignKey: 'adminId' });

// User - School (Usuarios pertenecen a un colegio)
User.belongsTo(School, { as: 'school', foreignKey: 'schoolId' });
School.hasMany(User, { as: 'users', foreignKey: 'schoolId' });

// Subject - School
Subject.belongsTo(School, { as: 'school', foreignKey: 'schoolId' });
School.hasMany(Subject, { as: 'subjects', foreignKey: 'schoolId' });

// Subject - User (Teacher)
Subject.belongsTo(User, { as: 'teacher', foreignKey: 'teacherId' });
User.hasMany(Subject, { as: 'taughtSubjects', foreignKey: 'teacherId' });

// Period - School
Period.belongsTo(School, { as: 'school', foreignKey: 'schoolId' });
School.hasMany(Period, { as: 'periods', foreignKey: 'schoolId' });

// GradeReport - User (Student)
GradeReport.belongsTo(User, { as: 'student', foreignKey: 'studentId' });
User.hasMany(GradeReport, { as: 'gradeReports', foreignKey: 'studentId' });

// GradeReport - Subject
GradeReport.belongsTo(Subject, { as: 'subject', foreignKey: 'subjectId' });
Subject.hasMany(GradeReport, { as: 'gradeReports', foreignKey: 'subjectId' });

// GradeReport - School
GradeReport.belongsTo(School, { as: 'school', foreignKey: 'schoolId' });
School.hasMany(GradeReport, { as: 'gradeReports', foreignKey: 'schoolId' });

// Certificate - User (Student)
Certificate.belongsTo(User, { as: 'student', foreignKey: 'studentId' });
User.hasMany(Certificate, { as: 'certificates', foreignKey: 'studentId' });

// Certificate - School
Certificate.belongsTo(School, { as: 'school', foreignKey: 'schoolId' });
School.hasMany(Certificate, { as: 'certificates', foreignKey: 'schoolId' });

// Certificate - User (Issued By)
Certificate.belongsTo(User, { as: 'issuer', foreignKey: 'issuedBy' });
User.hasMany(Certificate, { as: 'issuedCertificates', foreignKey: 'issuedBy' });

// Student - School
Student.belongsTo(School, { as: 'school', foreignKey: 'schoolId' });
School.hasMany(Student, { as: 'students', foreignKey: 'schoolId' });

// GradeReport - Student
GradeReport.belongsTo(Student, { as: 'studentData', foreignKey: 'studentId' });
Student.hasMany(GradeReport, { as: 'gradeReports', foreignKey: 'studentId' });

// Certificate - Student
Certificate.belongsTo(Student, { as: 'studentData', foreignKey: 'studentId' });
Student.hasMany(Certificate, { as: 'certificates', foreignKey: 'studentId' });

export {
  User,
  School,
  Subject,
  Period,
  GradeReport,
  Certificate,
  Student
};
