import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { FileText, Download, Search, Plus } from 'lucide-react';

const Certificates = () => {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [certificateType, setCertificateType] = useState('estudio');
  const [formData, setFormData] = useState({
    studentId: '',
    purpose: '',
    period: 'Anual',
    reason: '',
    startDate: '',
    endDate: '',
    observations: ''
  });

  useEffect(() => {
    fetchCertificates();
    fetchStudents();
  }, []);

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/certificates');
      setCertificates(data);
    } catch (error) {
      console.error('Error al cargar certificados:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const { data } = await api.get('/students');
      setStudents(data);
    } catch (error) {
      console.error('Error al cargar estudiantes:', error);
    }
  };

  const handleGenerateCertificate = async (e) => {
    e.preventDefault();

    try {
      let endpoint = '/certificates/generate/';
      let payload = {};

      if (certificateType === 'estudio') {
        endpoint += 'estudio';
        payload = {
          studentId: formData.studentId,
          purpose: formData.purpose
        };
      } else if (certificateType === 'excusa') {
        endpoint += 'excusa';
        payload = {
          studentId: formData.studentId,
          reason: formData.reason,
          startDate: formData.startDate,
          endDate: formData.endDate,
          observations: formData.observations
        };
      }

      const { data } = await api.post(endpoint, payload);
      
      alert(`Certificado generado: ${data.certificateNumber}`);
      setShowModal(false);
      fetchCertificates();
      resetForm();
    } catch (error) {
      alert('Error al generar certificado: ' + (error.response?.data?.message || error.message));
    }
  };

  const resetForm = () => {
    setFormData({
      studentId: '',
      purpose: '',
      period: 'Anual',
      reason: '',
      startDate: '',
      endDate: '',
      observations: ''
    });
  };

  const handleDownloadCertificate = (certificate) => {
    // Crear un documento simple HTML para imprimir
    const printWindow = window.open('', '', 'height=800,width=800');
    printWindow.document.write(`
      <html>
        <head>
          <title>Certificado ${certificate.certificateNumber}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 40px;
              line-height: 1.8;
            }
            h1 {
              text-align: center;
              color: #1f2937;
            }
            .certificate-number {
              text-align: right;
              color: #6b7280;
              margin-bottom: 20px;
            }
            .content {
              white-space: pre-wrap;
              margin: 40px 0;
            }
            .footer {
              margin-top: 60px;
              text-align: center;
              color: #6b7280;
            }
          </style>
        </head>
        <body>
          <div class="certificate-number">
            Certificado No. ${certificate.certificateNumber}
          </div>
          <h1>${certificate.type.toUpperCase()}</h1>
          <div class="content">${certificate.content}</div>
          <div class="footer">
            Fecha de emisión: ${new Date(certificate.issueDate).toLocaleDateString('es-CO')}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <>
      <Navbar />
      <div className="certificates-container">
      <div className="certificates-header">
        <div>
          <h1>📄 Certificados y Excusas</h1>
          <p>Genera y gestiona certificados de estudio y excusas</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={20} />
          Nuevo Certificado
        </button>
      </div>

      <div className="certificates-stats">
        <div className="stat-card">
          <h3>{certificates.filter(c => c.type === 'estudio').length}</h3>
          <p>Certificados de Estudio</p>
        </div>
        <div className="stat-card">
          <h3>{certificates.filter(c => c.type === 'excusa').length}</h3>
          <p>Excusas</p>
        </div>
        <div className="stat-card">
          <h3>{certificates.filter(c => c.isValid).length}</h3>
          <p>Certificados Válidos</p>
        </div>
      </div>

      {loading ? (
        <p>Cargando...</p>
      ) : (
        <div className="certificates-list">
          {certificates.map((cert) => (
            <div key={cert._id} className="certificate-item">
              <div className="certificate-icon">
                <FileText size={32} />
              </div>
              <div className="certificate-info">
                <h3>{cert.type === 'estudio' ? 'Certificado de Estudio' : 'Excusa'}</h3>
                <p><strong>No.:</strong> {cert.certificateNumber}</p>
                <p><strong>Estudiante:</strong> {cert.student.name}</p>
                <p><strong>Fecha:</strong> {new Date(cert.issueDate).toLocaleDateString('es-CO')}</p>
                <span className={`badge badge-${cert.isValid ? 'success' : 'danger'}`}>
                  {cert.isValid ? 'Válido' : 'Inválido'}
                </span>
              </div>
              <button 
                className="btn btn-secondary"
                onClick={() => handleDownloadCertificate(cert)}
              >
                <Download size={18} />
                Descargar
              </button>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Generar Certificado</h2>
            
            <div className="certificate-type-selector">
              <button 
                className={`type-btn ${certificateType === 'estudio' ? 'active' : ''}`}
                onClick={() => setCertificateType('estudio')}
              >
                Certificado de Estudio
              </button>
              <button 
                className={`type-btn ${certificateType === 'excusa' ? 'active' : ''}`}
                onClick={() => setCertificateType('excusa')}
              >
                Excusa
              </button>
            </div>

            <form onSubmit={handleGenerateCertificate}>
              <div className="form-group">
                <label className="form-label">Estudiante *</label>
                <select
                  className="form-control"
                  value={formData.studentId}
                  onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                  required
                >
                  <option value="">Seleccione un estudiante</option>
                  {students.map(s => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
              </div>

              {certificateType === 'estudio' ? (
                <div className="form-group">
                  <label className="form-label">Propósito del Certificado *</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={formData.purpose}
                    onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                    required
                    placeholder="Ej: Trámite de matrícula en universidad"
                  />
                </div>
              ) : (
                <>
                  <div className="form-group">
                    <label className="form-label">Motivo de la Excusa *</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={formData.reason}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      required
                      placeholder="Ej: Cita médica"
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Fecha Inicio *</label>
                      <input
                        type="date"
                        className="form-control"
                        value={formData.startDate}
                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Fecha Fin *</label>
                      <input
                        type="date"
                        className="form-control"
                        value={formData.endDate}
                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Observaciones</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      value={formData.observations}
                      onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
                      placeholder="Observaciones adicionales (opcional)"
                    />
                  </div>
                </>
              )}

              <div className="modal-actions">
                <button type="button" className="btn" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Generar Certificado
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </>
  );
};

export default Certificates;
