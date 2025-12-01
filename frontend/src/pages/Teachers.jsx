import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { Search, Mail, Phone, BookOpen } from 'lucide-react';

const Teachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const { data } = await api.get('/teachers');
      setTeachers(data);
    } catch (error) {
      console.error('Error al cargar profesores:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTeachers = teachers.filter(teacher =>
    teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="container" style={{ paddingTop: '40px' }}>Cargando...</div>;
  }

  return (
    <>
      <Navbar />
      <div className="teachers-container">
      <div className="teachers-header">
        <div>
          <h1>Profesores</h1>
          <p>Gestiona todos los profesores del sistema</p>
        </div>
      </div>

      <div className="search-box">
        <Search size={20} />
        <input
          type="text"
          placeholder="Buscar profesores por nombre o email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {filteredTeachers.length === 0 ? (
        <div className="empty-state">
          <p>No se encontraron profesores</p>
        </div>
      ) : (
        <div className="teachers-grid">
          {filteredTeachers.map((teacher) => (
            <div key={teacher._id} className="teacher-card">
              <div className="teacher-card-header">
                <div className="teacher-card-avatar">
                  {teacher.name.charAt(0)}
                </div>
                <div className="teacher-card-info">
                  <h3>{teacher.name}</h3>
                  <span className={`badge badge-${teacher.isActive ? 'success' : 'danger'}`}>
                    {teacher.isActive ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
              </div>
              <div className="teacher-card-details">
                <div className="detail-item">
                  <Mail size={16} />
                  <span>{teacher.email}</span>
                </div>
                {teacher.phone && (
                  <div className="detail-item">
                    <Phone size={16} />
                    <span>{teacher.phone}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </>
  );
};

export default Teachers;
