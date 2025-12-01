import PDFDocument from 'pdfkit';

export const generateStudentReportPDF = async (studentData, schoolData, year, period) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ 
        size: 'LETTER',
        margins: { top: 40, bottom: 40, left: 40, right: 40 }
      });

      const buffers = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });

      // Encabezado del colegio
      doc.fontSize(10)
         .font('Helvetica-Bold')
         .text(schoolData.name.toUpperCase(), { align: 'center' });
      
      doc.fontSize(8)
         .font('Helvetica')
         .text(`${schoolData.address || ''}`, { align: 'center' })
         .text(`Tel: ${schoolData.phone || ''} - Email: ${schoolData.email || ''}`, { align: 'center' })
         .moveDown(0.5);

      // Título del informe
      doc.fontSize(12)
         .font('Helvetica-Bold')
         .text('INFORME DE CALIFICACIONES', { align: 'center' })
         .moveDown(0.8);

      // Información del estudiante
      const startY = doc.y;
      doc.fontSize(9).font('Helvetica-Bold');
      doc.text('Estudiante:', 50, startY);
      doc.font('Helvetica').text(studentData.name, 120, startY);

      doc.font('Helvetica-Bold').text('Código:', 350, startY);
      doc.font('Helvetica').text(studentData.studentCode, 400, startY);

      doc.font('Helvetica-Bold').text('Grado:', 50, startY + 15);
      doc.font('Helvetica').text(`${studentData.grade}${studentData.section ? ' - ' + studentData.section : ''}`, 120, startY + 15);

      doc.font('Helvetica-Bold').text('Período:', 350, startY + 15);
      doc.font('Helvetica').text(`${period}`, 400, startY + 15);

      doc.font('Helvetica-Bold').text('Año:', 50, startY + 30);
      doc.font('Helvetica').text(`${year}`, 120, startY + 30);

      doc.moveDown(2.5);

      // Tabla de calificaciones
      const tableTop = doc.y;
      const rowHeight = 20;
      const colWidths = {
        materia: 250,
        nota: 80,
        asistencia: 80,
        observaciones: 150
      };

      // Encabezados de tabla
      doc.fontSize(8).font('Helvetica-Bold');
      let currentX = 50;
      
      doc.rect(currentX, tableTop, colWidths.materia, rowHeight).stroke();
      doc.text('MATERIA', currentX + 5, tableTop + 6, { width: colWidths.materia - 10 });
      currentX += colWidths.materia;

      doc.rect(currentX, tableTop, colWidths.nota, rowHeight).stroke();
      doc.text('NOTA', currentX + 5, tableTop + 6, { width: colWidths.nota - 10, align: 'center' });
      currentX += colWidths.nota;

      doc.rect(currentX, tableTop, colWidths.asistencia, rowHeight).stroke();
      doc.text('ASISTENCIA', currentX + 5, tableTop + 6, { width: colWidths.asistencia - 10, align: 'center' });
      currentX += colWidths.asistencia;

      doc.rect(currentX, tableTop, colWidths.observaciones, rowHeight).stroke();
      doc.text('OBSERVACIONES', currentX + 5, tableTop + 6, { width: colWidths.observaciones - 10 });

      // Filas de materias
      let currentY = tableTop + rowHeight;
      doc.font('Helvetica').fontSize(8);

      studentData.subjects.forEach((subject, index) => {
        const grade = subject[`period${period}`];
        
        currentX = 50;
        
        // Materia
        doc.rect(currentX, currentY, colWidths.materia, rowHeight).stroke();
        doc.text(subject.name, currentX + 5, currentY + 6, { 
          width: colWidths.materia - 10,
          height: rowHeight - 6,
          ellipsis: true
        });
        currentX += colWidths.materia;

        // Nota
        doc.rect(currentX, currentY, colWidths.nota, rowHeight).stroke();
        if (grade.grade !== null && grade.grade !== undefined) {
          const gradeValue = Number(grade.grade).toFixed(1);
          doc.text(gradeValue, currentX + 5, currentY + 6, { 
            width: colWidths.nota - 10,
            align: 'center'
          });
        } else {
          doc.text('-', currentX + 5, currentY + 6, { 
            width: colWidths.nota - 10,
            align: 'center'
          });
        }
        currentX += colWidths.nota;

        // Asistencia
        doc.rect(currentX, currentY, colWidths.asistencia, rowHeight).stroke();
        doc.text(grade.attendance || '0', currentX + 5, currentY + 6, { 
          width: colWidths.asistencia - 10,
          align: 'center'
        });
        currentX += colWidths.asistencia;

        // Observaciones
        doc.rect(currentX, currentY, colWidths.observaciones, rowHeight).stroke();
        doc.text(grade.observations || '', currentX + 5, currentY + 6, { 
          width: colWidths.observaciones - 10,
          height: rowHeight - 6,
          ellipsis: true
        });

        currentY += rowHeight;

        // Nueva página si es necesario
        if (currentY > 700 && index < studentData.subjects.length - 1) {
          doc.addPage();
          currentY = 50;
        }
      });

      // Calcular promedio
      let totalGrade = 0;
      let gradeCount = 0;
      studentData.subjects.forEach(subject => {
        const grade = subject[`period${period}`].grade;
        if (grade !== null && grade !== undefined) {
          totalGrade += Number(grade);
          gradeCount++;
        }
      });
      const average = gradeCount > 0 ? (totalGrade / gradeCount).toFixed(2) : '0.00';

      // Fila de promedio
      currentY += 10;
      doc.fontSize(9).font('Helvetica-Bold');
      currentX = 50;
      
      doc.rect(currentX, currentY, colWidths.materia, rowHeight).stroke();
      doc.text('PROMEDIO GENERAL', currentX + 5, currentY + 6);
      currentX += colWidths.materia;

      doc.rect(currentX, currentY, colWidths.nota, rowHeight).stroke();
      doc.text(average, currentX + 5, currentY + 6, { 
        width: colWidths.nota - 10,
        align: 'center'
      });
      currentX += colWidths.nota;

      doc.rect(currentX, currentY, colWidths.asistencia + colWidths.observaciones, rowHeight).stroke();

      // Pie de página
      currentY += 60;
      doc.fontSize(8).font('Helvetica');
      doc.text('_________________________', 80, currentY, { align: 'left' });
      doc.text('_________________________', 320, currentY, { align: 'left' });
      
      doc.text('Firma Director(a)', 80, currentY + 15, { align: 'left' });
      doc.text('Firma Profesor(a)', 320, currentY + 15, { align: 'left' });

      // Fecha de emisión
      doc.fontSize(7)
         .text(`Fecha de emisión: ${new Date().toLocaleDateString('es-ES')}`, 50, 750, { align: 'left' });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};
