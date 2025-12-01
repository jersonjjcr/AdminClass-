import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { ArrowLeft, Users, Calendar, Clock } from 'lucide-react';

const ClassDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [classData, setClassData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClassDetail();
  }, [id]);

  const fetchClassDetail = async () => {
    try {
      const { data } = await api.get(`/classes/${id}`);
      setClassData(data);
    } catch (error) {
      console.error('Error al cargar clase:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container" style={{ paddingTop: '40px' }}>Cargando...</div>;
  }

  if (!classData) {
    return <div className="container" style={{ paddingTop: '40px' }}>Clase no encontrada</div>;
  }

  return (
    <div className="class-detail-container">
      <button className="btn-back" onClick={() => navigate('/classes')}>
        <ArrowLeft size={20} />
        Volver a Clases
      </button>

      <div className="class-detail-header">
        <div>
          <h1>{classData.name}</h1>
          <p className="class-subject">📚 {classData.subject}</p>
        </div>
        <span className={`badge badge-${classData.status === 'active' ? 'success' : 'warning'}`}>
          {classData.status}
        </span>
      </div>

      <div className="class-detail-grid">
        <div className="class-info-card">
          <h2>Información General</h2>
          <div className="info-section">
            <p><strong>Descripción:</strong></p>
            <p>{classData.description}</p>
          </div>
          <div className="info-row">
            <div className="info-item">
              <Calendar size={20} />
              <div>
                <p className="info-label">Horario</p>
                <p className="info-value">{classData.schedule.day}</p>
                <p className="info-subvalue">
                  {classData.schedule.startTime} - {classData.schedule.endTime}
                </p>
              </div>
            </div>
            <div className="info-item">
              <Users size={20} />
              <div>
                <p className="info-label">Capacidad</p>
                <p className="info-value">{classData.students.length}/{classData.capacity}</p>
                <p className="info-subvalue">estudiantes inscritos</p>
              </div>
            </div>
          </div>
          <div className="info-section">
            <p><strong>Profesor:</strong></p>
            <div className="teacher-info">
              <div className="teacher-avatar">
                {classData.teacher.name.charAt(0)}
              </div>
              <div>
                <p className="teacher-name">{classData.teacher.name}</p>
                <p className="teacher-email">{classData.teacher.email}</p>
              </div>
            </div>
          </div>
          <div className="info-section">
            <p><strong>Semestre:</strong> {classData.semester}</p>
          </div>
        </div>

        <div className="students-card">
          <h2>Estudiantes Inscritos ({classData.students.length})</h2>
          {classData.students.length === 0 ? (
            <p className="empty-message">No hay estudiantes inscritos</p>
          ) : (
            <div className="students-list">
              {classData.students.map((student) => (
                <div key={student._id} className="student-item">
                  <div className="student-avatar">
                    {student.name.charAt(0)}
                  </div>
                  <div className="student-info">
                    <p className="student-name">{student.name}</p>
                    <p className="student-email">{student.email}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClassDetail;
