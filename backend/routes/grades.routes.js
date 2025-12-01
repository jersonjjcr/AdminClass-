import express from 'express';
import { GradeReport, User, Subject, School, Student } from '../models/index.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import ExcelJS from 'exceljs';
import { generateStudentReportPDF } from '../utils/pdfGenerator.js';

const router = express.Router();

// Generar plantilla Excel para calificaciones
router.post('/generate-template', protect, authorize('admin', 'school_admin', 'teacher'), async (req, res) => {
  try {
    console.log('📋 Generando plantilla Excel...', req.body);
    const { subjectId, period, year } = req.body;

    const subject = await Subject.findByPk(subjectId, {
      include: [
        {
          model: School,
          as: 'school'
        },
        {
          model: User,
          as: 'teacher',
          attributes: ['name']
        }
      ]
    });

    if (!subject) {
      return res.status(404).json({ message: 'Materia no encontrada' });
    }

    // Crear plantilla vacía para que el profesor agregue estudiantes manualmente
    const students = [];

    // Crear workbook de Excel
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Calificaciones');

    // Configurar propiedades del documento
    workbook.creator = 'AdminClass';
    workbook.created = new Date();
    workbook.modified = new Date();

    // Estilos
    const headerStyle = {
      font: { bold: true, color: { argb: 'FFFFFFFF' }, size: 12 },
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4472C4' } },
      alignment: { vertical: 'middle', horizontal: 'center' },
      border: {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      }
    };

    const infoStyle = {
      font: { bold: true, size: 11 },
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE7E6E6' } }
    };

    // Información del colegio y materia
    worksheet.mergeCells('A1:F1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value = subject.school.name.toUpperCase();
    titleCell.font = { bold: true, size: 14, color: { argb: 'FF4472C4' } };
    titleCell.alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:F2');
    const subtitleCell = worksheet.getCell('A2');
    subtitleCell.value = `PLANILLA DE CALIFICACIONES - PERIODO ${period}`;
    subtitleCell.font = { bold: true, size: 12 };
    subtitleCell.alignment = { horizontal: 'center' };

    // Información de la materia
    worksheet.getCell('A4').value = 'Materia:';
    worksheet.getCell('A4').style = infoStyle;
    worksheet.getCell('B4').value = subject.name;
    
    worksheet.getCell('D4').value = 'Código:';
    worksheet.getCell('D4').style = infoStyle;
    worksheet.getCell('E4').value = subject.code;

    worksheet.getCell('A5').value = 'Grado:';
    worksheet.getCell('A5').style = infoStyle;
    worksheet.getCell('B5').value = `${subject.grade}${subject.section ? ' - ' + subject.section : ''}`;
    
    worksheet.getCell('D5').value = 'Profesor:';
    worksheet.getCell('D5').style = infoStyle;
    worksheet.getCell('E5').value = subject.teacher?.name || 'No asignado';

    worksheet.getCell('A6').value = 'Año:';
    worksheet.getCell('A6').style = infoStyle;
    worksheet.getCell('B6').value = year;
    
    worksheet.getCell('D6').value = 'Periodo:';
    worksheet.getCell('D6').style = infoStyle;
    worksheet.getCell('E6').value = period;

    // Encabezados de la tabla
    const headerRow = worksheet.getRow(8);
    headerRow.values = ['N°', 'Código', 'Nombre del Estudiante', 'Nota', 'Observaciones', 'Asistencias'];
    headerRow.eachCell((cell) => {
      cell.style = headerStyle;
    });
    headerRow.height = 25;

    // Anchos de columna
    worksheet.getColumn(1).width = 5;
    worksheet.getColumn(2).width = 15;
    worksheet.getColumn(3).width = 35;
    worksheet.getColumn(4).width = 10;
    worksheet.getColumn(5).width = 40;
    worksheet.getColumn(6).width = 12;

    // Agregar 30 filas vacías para que el profesor pueda agregar estudiantes
    const numRows = 30;
    for (let i = 1; i <= numRows; i++) {
      const row = worksheet.addRow([
        i,
        '', // Código del estudiante
        '', // Nombre del estudiante
        '', // Nota vacía
        '', // Observaciones vacías
        '' // Asistencias vacías
      ]);

      // Estilo de las celdas de datos
      row.eachCell((cell, colNumber) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };

        if (colNumber === 4) { // Columna de nota
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF2CC' } };
          cell.alignment = { horizontal: 'center' };
        }
        
        if (colNumber === 6) { // Columna de asistencias
          cell.alignment = { horizontal: 'center' };
        }
      });
    }

    // Instrucciones al final
    const instructionRow = worksheet.rowCount + 2;
    worksheet.mergeCells(`A${instructionRow}:F${instructionRow}`);
    const instructionCell = worksheet.getCell(`A${instructionRow}`);
    instructionCell.value = 'INSTRUCCIONES: Complete el código y nombre de cada estudiante. Ingrese las notas en la columna amarilla (0-5). Las observaciones son opcionales. Asistencias: número de clases asistidas.';
    instructionCell.font = { italic: true, size: 9, color: { argb: 'FF666666' } };

    // Validación de datos para la columna de notas (0-5 con decimales)
    for (let i = 9; i <= 8 + numRows; i++) {
      worksheet.getCell(`D${i}`).dataValidation = {
        type: 'decimal',
        operator: 'between',
        formula1: '0',
        formula2: '5',
        showErrorMessage: true,
        errorTitle: 'Nota inválida',
        error: 'La nota debe estar entre 0 y 5'
      };
    }

    // Generar el archivo
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=Calificaciones_${subject.name.replace(/\s+/g, '_')}_P${period}_${year}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Error al generar plantilla:', error);
    res.status(500).json({ message: error.message });
  }
});

// Carga masiva de calificaciones desde Excel
router.post('/bulk-upload', protect, authorize('admin', 'school_admin', 'teacher'), async (req, res) => {
  try {
    const { subjectId, period, year, file } = req.body;

    if (!period || period < 1 || period > 4) {
      return res.status(400).json({ message: 'Periodo inválido (debe ser 1-4)' });
    }

    const subject = await Subject.findByPk(subjectId);
    if (!subject) {
      return res.status(404).json({ message: 'Materia no encontrada' });
    }

    // El archivo viene como base64
    const buffer = Buffer.from(file, 'base64');
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);
    
    const worksheet = workbook.getWorksheet('Calificaciones');
    if (!worksheet) {
      return res.status(400).json({ message: 'Formato de archivo inválido' });
    }

    const results = [];
    const errors = [];

    // Empezar desde la fila 9 (después de los encabezados)
    for (let rowNumber = 9; rowNumber <= worksheet.rowCount; rowNumber++) {
      const row = worksheet.getRow(rowNumber);
      
      const studentCode = row.getCell(2).value?.toString().trim();
      const studentName = row.getCell(3).value?.toString().trim();
      const grade = row.getCell(4).value;
      const observations = row.getCell(5).value?.toString().trim() || '';
      const attendance = row.getCell(6).value || 0;

      // Si no hay código de estudiante, saltar la fila
      if (!studentCode || studentCode === '') continue;

      try {
        // Buscar o crear estudiante
        let [student, created] = await Student.findOrCreate({
          where: {
            studentCode: studentCode,
            schoolId: subject.schoolId
          },
          defaults: {
            studentCode: studentCode,
            name: studentName,
            grade: subject.grade,
            section: subject.section,
            schoolId: subject.schoolId
          }
        });

        // Si el estudiante ya existía pero el nombre es diferente, actualizar
        if (!created && student.name !== studentName) {
          await student.update({ name: studentName });
        }

        // Validar nota
        if (grade !== null && grade !== undefined && grade !== '') {
          const numericGrade = parseFloat(grade);
          if (isNaN(numericGrade) || numericGrade < 0 || numericGrade > 5) {
            errors.push({
              row: rowNumber,
              studentCode,
              studentName,
              error: 'Nota inválida (debe estar entre 0 y 5)'
            });
            continue;
          }

          // Buscar o crear reporte de calificaciones
          let [gradeReport, created] = await GradeReport.findOrCreate({
            where: {
              studentId: student.id,
              subjectId: subject.id,
              year: year
            },
            defaults: {
              schoolId: subject.schoolId,
              year: year
            }
          });

          // Actualizar el periodo correspondiente
          const updateData = {};
          updateData[`period${period}Grade`] = numericGrade;
          updateData[`period${period}Observations`] = observations;
          updateData[`period${period}Attendance`] = parseInt(attendance) || 0;

          await gradeReport.update(updateData);

          results.push({
            row: rowNumber,
            studentCode,
            studentName: student.name,
            grade: numericGrade,
            status: 'success'
          });
        }
      } catch (error) {
        errors.push({
          row: rowNumber,
          studentCode,
          studentName,
          error: error.message
        });
      }
    }

    res.json({
      message: 'Proceso completado',
      summary: {
        total: results.length + errors.length,
        success: results.length,
        errors: errors.length
      },
      results,
      errors
    });
  } catch (error) {
    console.error('Error al procesar archivo:', error);
    res.status(500).json({ message: error.message });
  }
});

// Obtener reporte de calificaciones por periodo
router.get('/period-report/:subjectId/:period/:year', protect, async (req, res) => {
  try {
    const { subjectId, period, year } = req.params;

    const gradeReports = await GradeReport.findAll({
      where: {
        subjectId: subjectId,
        year: year
      },
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'name', 'studentCode', 'grade', 'section']
        },
        {
          model: Subject,
          as: 'subject',
          attributes: ['id', 'name', 'code']
        }
      ],
      order: [[{ model: User, as: 'student' }, 'name', 'ASC']]
    });

    const periodData = gradeReports.map(report => ({
      student: report.student,
      subject: report.subject,
      grade: report[`period${period}Grade`],
      observations: report[`period${period}Observations`],
      attendance: report[`period${period}Attendance`]
    }));

    res.json(periodData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Obtener reporte anual de un estudiante
router.get('/annual-report/:studentId/:year', protect, async (req, res) => {
  try {
    const { studentId, year } = req.params;

    const gradeReports = await GradeReport.findAll({
      where: {
        studentId: studentId,
        year: year
      },
      include: [
        {
          model: Subject,
          as: 'subject',
          attributes: ['id', 'name', 'code']
        }
      ],
      order: [[{ model: Subject, as: 'subject' }, 'name', 'ASC']]
    });

    const student = await Student.findByPk(studentId, {
      attributes: ['id', 'name', 'studentCode', 'grade', 'section']
    });

    res.json({
      student,
      year,
      subjects: gradeReports.map(report => ({
        subject: report.subject,
        period1: {
          grade: report.period1Grade,
          observations: report.period1Observations,
          attendance: report.period1Attendance
        },
        period2: {
          grade: report.period2Grade,
          observations: report.period2Observations,
          attendance: report.period2Attendance
        },
        period3: {
          grade: report.period3Grade,
          observations: report.period3Observations,
          attendance: report.period3Attendance
        },
        period4: {
          grade: report.period4Grade,
          observations: report.period4Observations,
          attendance: report.period4Attendance
        },
        finalGrade: report.finalGrade,
        finalObservations: report.finalObservations
      }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Obtener estudiantes por grado y sección
router.get('/students', protect, async (req, res) => {
  try {
    const { grade, section, schoolId } = req.query;

    const whereClause = {
      schoolId: schoolId || req.user.schoolId,
      status: 'active'
    };

    if (grade) whereClause.grade = grade;
    if (section) whereClause.section = section;

    const students = await Student.findAll({
      where: whereClause,
      order: [['studentCode', 'ASC']],
      attributes: ['id', 'studentCode', 'name', 'grade', 'section']
    });

    res.json(students);
  } catch (error) {
    console.error('Error al obtener estudiantes:', error);
    res.status(500).json({ message: 'Error al obtener estudiantes' });
  }
});

// Generar informe PDF individual de un estudiante
router.post('/generate-student-report', protect, authorize('admin', 'school_admin', 'teacher'), async (req, res) => {
  try {
    const { studentId, period, year } = req.body;

    console.log('📄 Generando informe PDF de estudiante...', { studentId, period, year });

    // Obtener estudiante
    const student = await Student.findByPk(studentId, {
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

    // Obtener todas las calificaciones del estudiante
    const gradeReports = await GradeReport.findAll({
      where: {
        studentId: studentId,
        year: year
      },
      include: [
        {
          model: Subject,
          as: 'subject',
          attributes: ['id', 'name', 'code']
        }
      ],
      order: [[{ model: Subject, as: 'subject' }, 'name', 'ASC']]
    });

    // Formatear datos para el PDF
    const studentData = {
      name: student.name,
      studentCode: student.studentCode,
      grade: student.grade,
      section: student.section,
      subjects: gradeReports.map(report => ({
        name: report.subject.name,
        code: report.subject.code,
        period1: {
          grade: report.period1Grade,
          observations: report.period1Observations,
          attendance: report.period1Attendance
        },
        period2: {
          grade: report.period2Grade,
          observations: report.period2Observations,
          attendance: report.period2Attendance
        },
        period3: {
          grade: report.period3Grade,
          observations: report.period3Observations,
          attendance: report.period3Attendance
        },
        period4: {
          grade: report.period4Grade,
          observations: report.period4Observations,
          attendance: report.period4Attendance
        }
      }))
    };

    const schoolData = {
      name: student.school.name,
      address: student.school.address,
      phone: student.school.phone,
      email: student.school.email
    };

    // Generar PDF
    const pdfBuffer = await generateStudentReportPDF(studentData, schoolData, year, period);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Informe_${student.name.replace(/\s+/g, '_')}_P${period}_${year}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Error al generar informe PDF:', error);
    res.status(500).json({ message: error.message });
  }
});

// Generar informes de notas en Excel por grado
router.post('/generate-report', protect, authorize('admin', 'school_admin', 'teacher'), async (req, res) => {
  try {
    const { grade, section, period, year, schoolId } = req.body;

    console.log('📊 Generando informe de notas...', { grade, section, period, year, schoolId });

    // Obtener el colegio
    const school = await School.findByPk(schoolId);
    if (!school) {
      return res.status(404).json({ message: 'Colegio no encontrado' });
    }

    // Obtener todas las materias del grado
    const subjects = await Subject.findAll({
      where: {
        schoolId: schoolId,
        grade: grade,
        section: section || null
      },
      include: [
        {
          model: User,
          as: 'teacher',
          attributes: ['name']
        }
      ],
      order: [['name', 'ASC']]
    });

    if (subjects.length === 0) {
      return res.status(404).json({ message: 'No hay materias registradas para este grado' });
    }

    // Obtener todos los estudiantes del grado con sus calificaciones
    const students = await Student.findAll({
      where: {
        schoolId: schoolId,
        grade: grade,
        section: section || null,
        status: 'active'
      },
      order: [['name', 'ASC']]
    });

    if (students.length === 0) {
      return res.status(404).json({ message: 'No hay estudiantes registrados para este grado' });
    }

    // Crear workbook de Excel
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Informe de Notas');

    // Configurar propiedades del documento
    workbook.creator = 'AdminClass';
    workbook.created = new Date();

    // Estilos
    const headerStyle = {
      font: { bold: true, color: { argb: 'FFFFFFFF' }, size: 12 },
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2563EB' } },
      alignment: { vertical: 'middle', horizontal: 'center', wrapText: true },
      border: {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      }
    };

    const titleStyle = {
      font: { bold: true, size: 16, color: { argb: 'FF2563EB' } },
      alignment: { horizontal: 'center' }
    };

    const passingGradeStyle = {
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD1FAE5' } }
    };

    const failingGradeStyle = {
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFECACA' } }
    };

    // Título
    worksheet.mergeCells('A1:' + String.fromCharCode(65 + 2 + subjects.length) + '1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value = school.name.toUpperCase();
    titleCell.style = titleStyle;

    worksheet.mergeCells('A2:' + String.fromCharCode(65 + 2 + subjects.length) + '2');
    const subtitleCell = worksheet.getCell('A2');
    subtitleCell.value = `INFORME DE CALIFICACIONES - PERIODO ${period} - ${year}`;
    subtitleCell.font = { bold: true, size: 14 };
    subtitleCell.alignment = { horizontal: 'center' };

    worksheet.mergeCells('A3:' + String.fromCharCode(65 + 2 + subjects.length) + '3');
    const gradeCell = worksheet.getCell('A3');
    gradeCell.value = `GRADO ${grade}${section ? ' - SECCIÓN ' + section : ''}`;
    gradeCell.font = { bold: true, size: 12 };
    gradeCell.alignment = { horizontal: 'center' };

    // Espacio
    worksheet.getRow(4).height = 10;

    // Encabezados
    const headerRow = worksheet.getRow(5);
    const headers = ['N°', 'Código', 'Nombre del Estudiante', ...subjects.map(s => s.name), 'Promedio'];
    headerRow.values = headers;
    headerRow.eachCell((cell) => {
      cell.style = headerStyle;
    });
    headerRow.height = 30;

    // Configurar anchos de columna
    worksheet.getColumn(1).width = 5;
    worksheet.getColumn(2).width = 15;
    worksheet.getColumn(3).width = 35;
    subjects.forEach((_, idx) => {
      worksheet.getColumn(4 + idx).width = 12;
    });
    worksheet.getColumn(4 + subjects.length).width = 12;

    // Agregar datos de estudiantes
    for (let i = 0; i < students.length; i++) {
      const student = students[i];
      const rowData = [
        i + 1,
        student.studentCode,
        student.name
      ];

      let totalGrade = 0;
      let subjectCount = 0;

      // Obtener calificaciones para cada materia
      for (const subject of subjects) {
        const gradeReport = await GradeReport.findOne({
          where: {
            studentId: student.id,
            subjectId: subject.id,
            year: year
          }
        });

        const grade = gradeReport ? gradeReport[`period${period}Grade`] : null;
        rowData.push(grade !== null && grade !== undefined ? parseFloat(grade) : '-');
        
        if (grade !== null && grade !== undefined) {
          totalGrade += parseFloat(grade);
          subjectCount++;
        }
      }

      // Calcular promedio
      const average = subjectCount > 0 ? (totalGrade / subjectCount) : 0;
      rowData.push(subjectCount > 0 ? average.toFixed(2) : '-');

      const row = worksheet.addRow(rowData);

      // Aplicar estilos a las calificaciones
      row.eachCell((cell, colNumber) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };

        if (colNumber >= 4) {
          cell.alignment = { horizontal: 'center' };
          
          if (cell.value !== '-' && typeof cell.value === 'number') {
            const numValue = parseFloat(cell.value);
            if (numValue >= 3) {
              cell.fill = passingGradeStyle.fill;
            } else {
              cell.fill = failingGradeStyle.fill;
            }
            cell.value = numValue.toFixed(1);
          }
        }
      });
    }

    // Leyenda
    const legendRow = worksheet.rowCount + 2;
    worksheet.getCell(`A${legendRow}`).value = 'LEYENDA:';
    worksheet.getCell(`A${legendRow}`).font = { bold: true };
    
    worksheet.getCell(`B${legendRow}`).value = 'Aprobado (≥ 3.0)';
    worksheet.getCell(`B${legendRow}`).fill = passingGradeStyle.fill;
    
    worksheet.getCell(`C${legendRow}`).value = 'Reprobado (< 3.0)';
    worksheet.getCell(`C${legendRow}`).fill = failingGradeStyle.fill;

    // Generar el archivo
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=Informe_Notas_Grado_${grade}_P${period}_${year}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Error al generar informe:', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;
