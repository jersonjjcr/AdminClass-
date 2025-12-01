import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { Download, Upload, FileSpreadsheet, CheckCircle, XCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const GradesManagement = () => {
  const { user } = useAuth();
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(subjectId || '');
  const [selectedPeriod, setSelectedPeriod] = useState(1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);

  useEffect(() => {
    fetchSubjects();
  }, []);

  useEffect(() => {
    if (subjectId) {
      setSelectedSubject(subjectId);
    }
  }, [subjectId]);

  useEffect(() => {
    if (selectedSubject) {
      fetchGrades();
    }
  }, [selectedSubject, selectedPeriod, selectedYear]);

  const fetchSubjects = async () => {
    try {
      const { data } = await api.get('/subjects');
      setSubjects(data);
    } catch (error) {
      console.error('Error al cargar materias:', error);
    }
  };

  const fetchGrades = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(
        `/grades/period-report/${selectedSubject}/${selectedPeriod}/${selectedYear}`
      );
      setGrades(data);
    } catch (error) {
      console.error('Error al cargar notas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateTemplate = async () => {
    if (!selectedSubject) {
      alert('Por favor selecciona una materia');
      return;
    }

    try {
      const response = await api.post(
        '/grades/generate-template',
        {
          subjectId: selectedSubject,
          period: selectedPeriod,
          year: selectedYear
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
      
      const subject = subjects.find(s => s.id == selectedSubject);
      link.download = `Calificaciones_${subject?.name.replace(/\s+/g, '_')}_P${selectedPeriod}_${selectedYear}.xlsx`;
      link.click();
    } catch (error) {
      console.error('Error al generar plantilla:', error);
      alert('Error al generar la plantilla Excel');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!selectedSubject) {
      alert('Por favor selecciona una materia primero');
      return;
    }

    try {
      setLoading(true);
      
      // Convertir archivo a base64
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target.result.split(',')[1];
        
        try {
          const { data } = await api.post(
            '/grades/bulk-upload',
            {
              subjectId: selectedSubject,
              period: selectedPeriod,
              year: selectedYear,
              file: base64
            }
          );

          setUploadResult(data);
          fetchGrades();
          
          // Limpiar input
          e.target.value = '';
        } catch (error) {
          console.error('Error al cargar archivo:', error);
          alert('Error al procesar el archivo: ' + (error.response?.data?.message || error.message));
        } finally {
          setLoading(false);
        }
      };
      
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error:', error);
      setLoading(false);
    }
  };

  const handleUpdateGrade = async (gradeId, newValue) => {
    try {
      await api.put(`/grades/${gradeId}/period/${selectedPeriod}`, {
        grade: parseFloat(newValue),
        observations: ''
      });
      fetchGrades();
    } catch (error) {
      alert('Error al actualizar nota');
    }
  };

  return (
    <>
      <Navbar />
      <div className="grades-management-page">
        <div className="grades-container">
          {subjectId && (
            <button onClick={() => navigate('/subjects')} className="grades-back-button">
              <ArrowLeft size={20} />
              Volver a Materias
            </button>
          )}
          
          <div className="grades-header">
            <h1>📊 Gestión de Notas</h1>
            <p>Administra las calificaciones por periodo académico usando plantillas Excel</p>
          </div>

          <div className="grades-controls-card">
            <div className="grades-filters">
              <div className="grades-filter-group">
                <label className="grades-filter-label">📚 Materia</label>
                <select 
                  value={selectedSubject} 
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="grades-filter-select"
                >
                  <option value="">Seleccione una materia</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} - {s.grade}{s.section && ` ${s.section}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grades-filter-group">
                <label className="grades-filter-label">📅 Periodo</label>
                <select 
                  value={selectedPeriod} 
                  onChange={(e) => setSelectedPeriod(Number(e.target.value))}
                  className="grades-filter-select"
                >
                  <option value={1}>Periodo 1</option>
                  <option value={2}>Periodo 2</option>
                  <option value={3}>Periodo 3</option>
                  <option value={4}>Periodo 4</option>
                </select>
              </div>

              <div className="grades-filter-group">
                <label className="grades-filter-label">🗓️ Año</label>
                <select 
                  value={selectedYear} 
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="grades-filter-select"
                >
                  {[2024, 2025, 2026].map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grades-actions">
              <button 
                className="grades-btn grades-btn-download"
                onClick={handleGenerateTemplate}
                disabled={!selectedSubject}
              >
                <Download size={20} />
                Descargar Plantilla Excel
              </button>
              
              <label className="grades-btn grades-btn-upload">
                <Upload size={20} />
                Cargar Archivo Excel
                <input 
                  type="file" 
                  accept=".xlsx,.xls" 
                  onChange={handleFileUpload}
                  disabled={!selectedSubject}
                />
              </label>
            </div>
          </div>

          {uploadResult && (
            <div className="grades-result-card">
              <div className="grades-result-header">
                <AlertCircle size={24} />
                <h3>Resultado de la Carga</h3>
              </div>
              
              <div className="grades-stats-grid">
                <div className="grades-stat-box total">
                  <div className="grades-stat-label">Total Procesados</div>
                  <h2 className="grades-stat-value">{uploadResult.summary.total}</h2>
                </div>
                <div className="grades-stat-box success">
                  <div className="grades-stat-label">Éxitos</div>
                  <h2 className="grades-stat-value">{uploadResult.summary.success}</h2>
                </div>
                <div className="grades-stat-box error">
                  <div className="grades-stat-label">Errores</div>
                  <h2 className="grades-stat-value">{uploadResult.summary.errors}</h2>
                </div>
              </div>

              {uploadResult.errors.length > 0 && (
                <div className="grades-errors-section">
                  <h4 className="grades-section-title">
                    <XCircle size={20} />
                    Errores encontrados
                  </h4>
                  <div className="grades-items-list">
                    {uploadResult.errors.map((error, idx) => (
                      <div key={idx} className="grades-item error">
                        <XCircle size={18} className="grades-item-icon" />
                        <span>
                          <strong>Fila {error.row}</strong> - {error.studentName || error.studentCode}: {error.error}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {uploadResult.results.length > 0 && (
                <div className="grades-success-section">
                  <h4 className="grades-section-title">
                    <CheckCircle size={20} />
                    Registros exitosos
                  </h4>
                  <div className="grades-items-list">
                    {uploadResult.results.slice(0, 10).map((result, idx) => (
                      <div key={idx} className="grades-item success">
                        <CheckCircle size={18} className="grades-item-icon" />
                        <span>{result.studentName} - Nota: {result.grade}</span>
                      </div>
                    ))}
                    {uploadResult.results.length > 10 && (
                      <div className="grades-more-indicator">
                        ... y {uploadResult.results.length - 10} más
                      </div>
                    )}
                  </div>
                </div>
              )}

              <button onClick={() => setUploadResult(null)} className="grades-close-btn">
                Cerrar
              </button>
            </div>
          )}

          {selectedSubject && (
            <div className="grades-table-card">
              <div className="grades-table-header">
                <h3 className="grades-table-title">
                  📋 Notas Registradas
                  <span className="grades-period-badge">Periodo {selectedPeriod}</span>
                </h3>
              </div>
              
              {loading ? (
                <div className="grades-loading">
                  <div className="grades-spinner"></div>
                  <p className="grades-loading-text">Cargando notas...</p>
                </div>
              ) : grades.length === 0 ? (
                <div className="grades-empty">
                  <FileSpreadsheet size={80} className="grades-empty-icon" />
                  <p className="grades-empty-title">No hay notas registradas</p>
                  <p className="grades-empty-subtitle">Descarga la plantilla Excel y carga las calificaciones</p>
                </div>
              ) : (
                <div className="grades-table-wrapper">
                  <table className="grades-table">
                    <thead>
                      <tr>
                        <th>Código</th>
                        <th>Estudiante</th>
                        <th style={{ textAlign: 'center' }}>Grado</th>
                        <th style={{ textAlign: 'center' }}>Nota</th>
                        <th style={{ textAlign: 'center' }}>Asistencias</th>
                        <th>Observaciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {grades.map((item, idx) => (
                        <tr key={idx}>
                          <td>
                            <span className="student-code">{item.student.studentCode}</span>
                          </td>
                          <td className="student-name">{item.student.name}</td>
                          <td style={{ textAlign: 'center' }}>{item.student.grade}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span className={`grade-value ${
                              item.grade === null || item.grade === undefined ? 'empty' : 
                              Number(item.grade) >= 3 ? 'passing' : 'failing'
                            }`}>
                              {item.grade !== null && item.grade !== undefined ? Number(item.grade).toFixed(1) : '-'}
                            </span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <span className="attendance-count">{item.attendance || 0}</span>
                          </td>
                          <td className="observations">{item.observations || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default GradesManagement;
