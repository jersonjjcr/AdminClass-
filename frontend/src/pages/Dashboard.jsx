import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import AccessCodesManager from '../components/AccessCodesManager';
import api from '../api/axios';
import { BookOpen, Users, GraduationCap, TrendingUp } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalClasses: 0,
    totalStudents: 0,
    totalTeachers: 0,
    myClasses: 0
  });
  const [recentClasses, setRecentClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch subjects (materias) instead of classes
      const [subjectsRes, studentsRes, teachersRes] = await Promise.all([
        api.get('/subjects'),
        api.get('/students'),
        api.get('/teachers')
      ]);

      setRecentClasses(subjectsRes.data.slice(0, 5));
      
      setStats({
        totalClasses: subjectsRes.data.length,
        totalStudents: studentsRes.data.length,
        totalTeachers: teachersRes.data.length,
        myClasses: subjectsRes.data.length
      });
    } catch (error) {
      console.error('Error al cargar datos:', error);
      // Set default values on error
      setStats({
        totalClasses: 0,
        totalStudents: 0,
        totalTeachers: 0,
        myClasses: 0
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container" style={{ paddingTop: '40px' }}>Cargando...</div>;
  }

  return (
    <>
      <Navbar />
      <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>Bienvenido, {user?.name}</h1>
          <p>Aquí está tu resumen académico</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#dbeafe' }}>
            <BookOpen size={32} color="#2563eb" />
          </div>
          <div className="stat-content">
            <p className="stat-label">Total Materias</p>
            <h2 className="stat-value">{stats.totalClasses}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#d1fae5' }}>
            <Users size={32} color="#059669" />
          </div>
          <div className="stat-content">
            <p className="stat-label">Estudiantes</p>
            <h2 className="stat-value">{stats.totalStudents}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#fef3c7' }}>
            <GraduationCap size={32} color="#d97706" />
          </div>
          <div className="stat-content">
            <p className="stat-label">Profesores</p>
            <h2 className="stat-value">{stats.totalTeachers}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#e9d5ff' }}>
            <TrendingUp size={32} color="#9333ea" />
          </div>
          <div className="stat-content">
            <p className="stat-label">Mis Materias</p>
            <h2 className="stat-value">{stats.myClasses}</h2>
          </div>
        </div>
      </div>

      {/* Códigos de acceso (solo para school_admin) */}
      {(user?.role === 'school_admin' || user?.role === 'admin') && user?.schoolId && (
        <div style={{ marginBottom: '2rem' }}>
          <AccessCodesManager schoolId={user.schoolId} />
        </div>
      )}

      <div className="recent-classes">
        <h2>Materias Recientes</h2>
        {recentClasses.length === 0 ? (
          <p className="empty-state">No hay materias disponibles</p>
        ) : (
          <div className="classes-list">
            {recentClasses.map((subject) => (
              <div key={subject.id} className="class-card">
                <div className="class-header">
                  <h3>{subject.name}</h3>
                  <span className="badge badge-primary">
                    {subject.code}
                  </span>
                </div>
                <p className="class-description">{subject.description || 'Sin descripción'}</p>
                <div className="class-info">
                  <span>📚 Grado {subject.grade}</span>
                  {subject.section && <span>📝 Sección {subject.section}</span>}
                  {subject.teacher && <span>👨‍🏫 {subject.teacher.name}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      </div>
    </>
  );
};

export default Dashboard;
