import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { Plus, Search } from 'lucide-react';

const Classes = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    subject: '',
    capacity: '',
    semester: '',
    schedule: {
      day: 'Lunes',
      startTime: '',
      endTime: ''
    }
  });

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const { data } = await api.get('/classes');
      setClasses(data);
    } catch (error) {
      console.error('Error al cargar clases:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/classes', formData);
      setShowModal(false);
      fetchClasses();
      resetForm();
    } catch (error) {
      alert(error.response?.data?.message || 'Error al crear clase');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      subject: '',
      capacity: '',
      semester: '',
      schedule: {
        day: 'Lunes',
        startTime: '',
        endTime: ''
      }
    });
  };

  const filteredClasses = classes.filter(cls =>
    cls.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cls.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="container" style={{ paddingTop: '40px' }}>Cargando...</div>;
  }

  return (
    <div className="classes-container">
      <div className="classes-header">
        <div>
          <h1>Gestión de Clases</h1>
          <p>Administra todas las clases del sistema</p>
        </div>
        {(user?.role === 'admin' || user?.role === 'teacher') && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={20} />
            Nueva Clase
          </button>
        )}
      </div>

      <div className="search-box">
        <Search size={20} />
        <input
          type="text"
          placeholder="Buscar clases por nombre o materia..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {filteredClasses.length === 0 ? (
        <div className="empty-state">
          <p>No se encontraron clases</p>
        </div>
      ) : (
        <div className="classes-grid">
          {filteredClasses.map((cls) => (
            <Link to={`/classes/${cls._id}`} key={cls._id} className="class-item">
              <div className="class-item-header">
                <h3>{cls.name}</h3>
                <span className={`badge badge-${cls.status === 'active' ? 'success' : 'warning'}`}>
                  {cls.status}
                </span>
              </div>
              <p className="class-item-description">{cls.description}</p>
              <div className="class-item-details">
                <div className="detail-row">
                  <span>📚 Materia:</span>
                  <strong>{cls.subject}</strong>
                </div>
                <div className="detail-row">
                  <span>👨‍🏫 Profesor:</span>
                  <strong>{cls.teacher.name}</strong>
                </div>
                <div className="detail-row">
                  <span>👥 Estudiantes:</span>
                  <strong>{cls.students.length}/{cls.capacity}</strong>
                </div>
                <div className="detail-row">
                  <span>📅 Horario:</span>
                  <strong>{cls.schedule.day} {cls.schedule.startTime}</strong>
                </div>
                <div className="detail-row">
                  <span>📖 Semestre:</span>
                  <strong>{cls.semester}</strong>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Nueva Clase</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Nombre de la Clase</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Descripción</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Materia</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Capacidad</label>
                  <input
                    type="number"
                    className="form-control"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                    required
                    min="1"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Semestre</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.semester}
                  onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                  required
                  placeholder="2024-1"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Día</label>
                  <select
                    className="form-control"
                    value={formData.schedule.day}
                    onChange={(e) => setFormData({
                      ...formData,
                      schedule: { ...formData.schedule, day: e.target.value }
                    })}
                  >
                    <option>Lunes</option>
                    <option>Martes</option>
                    <option>Miércoles</option>
                    <option>Jueves</option>
                    <option>Viernes</option>
                    <option>Sábado</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Hora Inicio</label>
                  <input
                    type="time"
                    className="form-control"
                    value={formData.schedule.startTime}
                    onChange={(e) => setFormData({
                      ...formData,
                      schedule: { ...formData.schedule, startTime: e.target.value }
                    })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Hora Fin</label>
                  <input
                    type="time"
                    className="form-control"
                    value={formData.schedule.endTime}
                    onChange={(e) => setFormData({
                      ...formData,
                      schedule: { ...formData.schedule, endTime: e.target.value }
                    })}
                    required
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Crear Clase
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Classes;
