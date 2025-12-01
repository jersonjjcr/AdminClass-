import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, BookOpen, Users, GraduationCap, LayoutDashboard, FileText, ClipboardList, BarChart3 } from 'lucide-react';
import WorkspaceSelector from './WorkspaceSelector';

const Navbar = () => {
  const { user, logout, currentSchoolId, setCurrentSchool } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSchoolChange = (schoolId) => {
    setCurrentSchool(schoolId);
    window.location.reload(); // Recargar para obtener datos del nuevo colegio
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/dashboard" className="navbar-brand">
          <BookOpen size={28} />
          <span>AdminClass</span>
        </Link>

        <div className="navbar-links">
          {user?.role === 'admin' && (
            <WorkspaceSelector 
              onSelectSchool={handleSchoolChange}
              currentSchoolId={currentSchoolId}
            />
          )}
          <Link to="/dashboard" className="nav-link">
            <LayoutDashboard size={20} />
            Dashboard
          </Link>
          {(user?.role === 'admin' || user?.role === 'school_admin') && (
            <Link to="/subjects" className="nav-link">
              <BookOpen size={20} />
              Materias
            </Link>
          )}
          {(user?.role === 'admin' || user?.role === 'teacher' || user?.role === 'school_admin') && (
            <>
              <Link to="/students" className="nav-link">
                <Users size={20} />
                Estudiantes
              </Link>
              <Link to="/grades" className="nav-link">
                <ClipboardList size={20} />
                Notas
              </Link>
              <Link to="/reports" className="nav-link">
                <BarChart3 size={20} />
                Informes
              </Link>
              <Link to="/certificates" className="nav-link">
                <FileText size={20} />
                Certificados
              </Link>
            </>
          )}
          {(user?.role === 'admin' || user?.role === 'school_admin') && (
            <Link to="/teachers" className="nav-link">
              <GraduationCap size={20} />
              Profesores
            </Link>
          )}
        </div>

        <div className="navbar-user">
          <div className="user-info">
            <img src={user?.avatar} alt={user?.name} className="user-avatar" />
            <div>
              <p className="user-name">{user?.name}</p>
              <p className="user-role">{user?.role}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-logout">
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
