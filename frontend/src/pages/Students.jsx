import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { Search, Mail, Phone } from 'lucide-react';

const Students = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const { data } = await api.get('/students');
      setStudents(data);
    } catch (error) {
      console.error('Error al cargar estudiantes:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="container" style={{ paddingTop: '40px' }}>Cargando...</div>;
  }

  return (
    <>
      <Navbar />
      <div className="students-container">
        <div className="students-header">
        <div>
          <h1>Estudiantes</h1>
          <p>Gestiona todos los estudiantes del sistema</p>
        </div>
      </div>

      <div className="search-box">
        <Search size={20} />
        <input
          type="text"
          placeholder="Buscar estudiantes por nombre o email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {filteredStudents.length === 0 ? (
        <div className="empty-state">
          <p>No se encontraron estudiantes</p>
        </div>
      ) : (
        <div className="students-grid">
          {filteredStudents.map((student) => (
            <div key={student._id} className="student-card">
              <div className="student-card-header">
                <div className="student-card-avatar">
                  {student.name.charAt(0)}
                </div>
                <div className="student-card-info">
                  <h3>{student.name}</h3>
                  <span className={`badge badge-${student.isActive ? 'success' : 'danger'}`}>
                    {student.isActive ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
              </div>
              <div className="student-card-details">
                <div className="detail-item">
                  <Mail size={16} />
                  <span>{student.email}</span>
                </div>
                {student.phone && (
                  <div className="detail-item">
                    <Phone size={16} />
                    <span>{student.phone}</span>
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

export default Students;
