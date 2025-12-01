import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Book, Plus, Upload, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import api from '../api/axios';

function Subjects() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [schools, setSchools] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newSubject, setNewSubject] = useState({
    name: '',
    code: '',
    description: '',
    grade: '',
    section: '',
    schoolId: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchSubjects();
    if (user?.role === 'admin') {
      fetchSchools();
    }
  }, []);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const response = await api.get('/subjects');
      setSubjects(response.data);
    } catch (error) {
      console.error('Error al cargar materias:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSchools = async () => {
    try {
      const response = await api.get('/schools');
      setSchools(response.data);
    } catch (error) {
      console.error('Error al cargar colegios:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await api.post('/subjects', newSubject);
      setShowModal(false);
      setNewSubject({ name: '', code: '', description: '', grade: '', section: '', schoolId: '' });
      fetchSubjects();
    } catch (error) {
      console.error('Error al crear materia:', error);
      alert('Error al crear la materia');
    } finally {
      setLoading(false);
    }
  };

  const handleCardClick = (subjectId) => {
    navigate(`/grades/${subjectId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8 fade-in">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Materias</h1>
            <p className="text-gray-600">Haz clic en una materia para gestionar calificaciones</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn-add-subject flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl"
          >
            <Plus size={20} />
            Nueva Materia
          </button>
        </div>

        {/* Grid de Materias */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        ) : subjects.length === 0 ? (
          <div className="text-center py-12 slide-in-from-bottom">
            <Book size={64} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg">No hay materias registradas</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {subjects.map((subject, index) => (
              <div
                key={subject.id}
                className="grid-item subject-card bg-white rounded-xl shadow-md hover:shadow-2xl transition-all cursor-pointer overflow-hidden"
                style={{ animationDelay: `${index * 0.05}s` }}
                onClick={() => handleCardClick(subject.id)}
              >
                <div className="subject-card-header bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 p-6 relative overflow-hidden">
                  <div className="subject-icon bg-white/20 backdrop-blur-sm w-16 h-16 rounded-full flex items-center justify-center mb-4">
                    <Book className="text-white" size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-1">{subject.name}</h3>
                  <p className="text-blue-100 text-sm">{subject.code}</p>
                </div>
                
                <div className="subject-card-body">
                  {subject.description && (
                    <p className="subject-description">{subject.description}</p>
                  )}
                  <div className="subject-info">
                    {subject.grade && <span>Grado: {subject.grade}</span>}
                    {subject.section && <span>Sección: {subject.section}</span>}
                  </div>
                  
                  <div className="excel-indicator">
                    <Upload size={18} />
                    <span>Cargar Excel</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal para Nueva Materia */}
        {showModal && (
          <div className="modal-backdrop">
            <div className="modal-content">
              <div className="modal-header">
                <h2>Nueva Materia</h2>
                <button onClick={() => setShowModal(false)} className="modal-close">
                  <X size={24} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="modal-body">
                {user?.role === 'admin' && (
                  <div className="form-group">
                    <label className="form-label">Colegio *</label>
                    <select
                      required
                      value={newSubject.schoolId}
                      onChange={(e) => setNewSubject({ ...newSubject, schoolId: e.target.value })}
                      className="form-control"
                    >
                      <option value="">Seleccione un colegio</option>
                      {schools.map(school => (
                        <option key={school.id} value={school.id}>
                          {school.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Nombre *</label>
                  <input
                    type="text"
                    required
                    value={newSubject.name}
                    onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                    className="form-control"
                    placeholder="Matemáticas"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Código *</label>
                  <input
                    type="text"
                    required
                    value={newSubject.code}
                    onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                    className="form-control"
                    placeholder="MAT-101"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Descripción</label>
                  <textarea
                    value={newSubject.description}
                    onChange={(e) => setNewSubject({ ...newSubject, description: e.target.value })}
                    className="form-control"
                    rows="3"
                    placeholder="Descripción de la materia..."
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Grado *</label>
                    <input
                      type="text"
                      required
                      value={newSubject.grade}
                      onChange={(e) => setNewSubject({ ...newSubject, grade: e.target.value })}
                      className="form-control"
                      placeholder="1ro"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Sección</label>
                    <input
                      type="text"
                      value={newSubject.section}
                      onChange={(e) => setNewSubject({ ...newSubject, section: e.target.value })}
                      className="form-control"
                      placeholder="A"
                    />
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="btn"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary"
                  >
                    {loading ? 'Guardando...' : 'Guardar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Subjects;
