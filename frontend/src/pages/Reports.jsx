import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { FileText, Download, Filter } from 'lucide-react';

const Reports = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  
  const [filters, setFilters] = useState({
    grade: '',
    section: '',
    period: 1,
    year: new Date().getFullYear()
  });

  const grades = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const sections = ['A', 'B', 'C', 'D', 'E'];
  const periods = [1, 2, 3, 4];
  const years = [2023, 2024, 2025, 2026];

  useEffect(() => {
    if (filters.grade) {
      loadStudents();
    }
  }, [filters.grade, filters.section]);

  const loadStudents = async () => {
    try {
      setLoadingStudents(true);
      const { data } = await api.get('/grades/students', {
        params: {
          grade: filters.grade,
          section: filters.section || undefined
        }
      });
      setStudents(data);
    } catch (error) {
      console.error('Error cargando estudiantes:', error);
    } finally {
      setLoadingStudents(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
    if (name === 'grade' || name === 'section') {
      setSelectedStudent('');
    }
  };

  const handleGenerateReport = async () => {
    if (!filters.grade) {
      alert('Por favor selecciona un grado');
      return;
    }

    try {
      setGenerating(true);
      const response = await api.post(
        '/grades/generate-report',
        {
          grade: parseInt(filters.grade),
          section: filters.section || null,
          period: parseInt(filters.period),
          year: parseInt(filters.year),
          schoolId: user.schoolId
        },
        {
          responseType: 'blob'
        }
      );

      // Descargar archivo Excel
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `Informe_Notas_Grado_${filters.grade}_P${filters.period}_${filters.year}.xlsx`;
      link.click();
    } catch (error) {
      console.error('Error al generar informe:', error);
      alert(error.response?.data?.message || 'Error al generar el informe');
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateStudentReport = async () => {
    if (!selectedStudent) {
      alert('Por favor selecciona un estudiante');
      return;
    }

    try {
      setGenerating(true);
      const response = await api.post(
        '/grades/generate-student-report',
        {
          studentId: parseInt(selectedStudent),
          period: parseInt(filters.period),
          year: parseInt(filters.year)
        },
        {
          responseType: 'blob'
        }
      );

      // Descargar archivo PDF
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      const student = students.find(s => s.id == selectedStudent);
      link.download = `Informe_${student?.name.replace(/\s+/g, '_')}_P${filters.period}_${filters.year}.pdf`;
      link.click();
    } catch (error) {
      console.error('Error al generar informe:', error);
      alert(error.response?.data?.message || 'Error al generar el informe del estudiante');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="grades-container">
        <div className="grades-header">
          <div className="header-content">
            <div className="header-icon">
              <FileText size={32} />
            </div>
            <div>
              <h1>Informes de Calificaciones</h1>
              <p>Genera informes consolidados por grado y período</p>
            </div>
          </div>
        </div>

        <div className="grades-content">
          <div className="filters-card">
            <div className="filters-header">
              <Filter size={24} />
              <h3>Filtros del Informe</h3>
            </div>

            <div className="filters-grid">
              <div className="form-group">
                <label className="form-label">Grado *</label>
                <select
                  name="grade"
                  className="form-control"
                  value={filters.grade}
                  onChange={handleFilterChange}
                  required
                >
                  <option value="">Seleccionar grado</option>
                  {grades.map(g => (
                    <option key={g} value={g}>Grado {g}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Sección</label>
                <select
                  name="section"
                  className="form-control"
                  value={filters.section}
                  onChange={handleFilterChange}
                >
                  <option value="">Todas las secciones</option>
                  {sections.map(s => (
                    <option key={s} value={s}>Sección {s}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Período *</label>
                <select
                  name="period"
                  className="form-control"
                  value={filters.period}
                  onChange={handleFilterChange}
                  required
                >
                  {periods.map(p => (
                    <option key={p} value={p}>Período {p}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Año *</label>
                <select
                  name="year"
                  className="form-control"
                  value={filters.year}
                  onChange={handleFilterChange}
                  required
                >
                  {years.map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="filters-actions">
              <button
                onClick={handleGenerateReport}
                disabled={generating || !filters.grade}
                className="btn btn-primary"
                style={{ width: '100%', marginBottom: '0.5rem' }}
              >
                <Download size={20} />
                {generating ? 'Generando...' : 'Generar Informe Consolidado (Excel)'}
              </button>
            </div>
          </div>

          <div className="filters-card" style={{ marginTop: '1.5rem' }}>
            <div className="filters-header">
              <FileText size={24} />
              <h3>Informe Individual (PDF)</h3>
            </div>

            <div className="form-group">
              <label className="form-label">Seleccionar Estudiante</label>
              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="form-control"
                disabled={!filters.grade || loadingStudents}
              >
                <option value="">
                  {loadingStudents ? 'Cargando...' : 
                   !filters.grade ? 'Primero selecciona un grado' : 
                   students.length === 0 ? 'No hay estudiantes' : 
                   'Seleccionar estudiante'}
                </option>
                {students.map(student => (
                  <option key={student.id} value={student.id}>
                    {student.studentCode} - {student.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="filters-actions">
              <button
                onClick={handleGenerateStudentReport}
                disabled={generating || !selectedStudent}
                className="btn"
                style={{ 
                  width: '100%',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  color: 'white'
                }}
              >
                <FileText size={20} />
                {generating ? 'Generando...' : 'Generar Informe Individual (PDF)'}
              </button>
            </div>
          </div>

          <div className="info-card">
            <h3>📋 Información del Informe</h3>
            <ul>
              <li>El informe incluye <strong>todos los estudiantes</strong> del grado seleccionado</li>
              <li>Muestra las calificaciones de <strong>todas las materias</strong> del período</li>
              <li>Calcula el <strong>promedio general</strong> de cada estudiante</li>
              <li>Las notas aprobadas (≥ 3.0) se resaltan en <span style={{ backgroundColor: '#d1fae5', padding: '2px 8px', borderRadius: '4px' }}>verde</span></li>
              <li>Las notas reprobadas (&lt; 3.0) se resaltan en <span style={{ backgroundColor: '#fecaca', padding: '2px 8px', borderRadius: '4px' }}>rojo</span></li>
              <li>El archivo se descarga en formato <strong>Excel (.xlsx)</strong></li>
            </ul>
          </div>

          <div className="info-card" style={{ backgroundColor: '#fef3c7', borderLeft: '4px solid #f59e0b' }}>
            <h3>⚠️ Requisitos</h3>
            <ul>
              <li>Deben existir <strong>materias creadas</strong> para el grado seleccionado</li>
              <li>Deben haber <strong>estudiantes registrados</strong> (agregados mediante las plantillas de calificaciones)</li>
              <li>Al menos una materia debe tener <strong>calificaciones cargadas</strong> para el período</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};

export default Reports;
