import { useState, useEffect } from 'react';
import { Building2, Check } from 'lucide-react';
import api from '../api/axios';

const WorkspaceSelector = ({ onSelectSchool, currentSchoolId }) => {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSelector, setShowSelector] = useState(false);

  useEffect(() => {
    fetchSchools();
  }, []);

  const fetchSchools = async () => {
    try {
      const { data } = await api.get('/schools');
      setSchools(data);
    } catch (error) {
      console.error('Error al cargar colegios:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSchool = (schoolId) => {
    onSelectSchool(schoolId);
    setShowSelector(false);
  };

  const currentSchool = schools.find(s => s.id === currentSchoolId);

  return (
    <div className="workspace-selector">
      <button 
        onClick={() => setShowSelector(!showSelector)}
        className="workspace-button"
      >
        <Building2 size={20} />
        <span>{currentSchool ? currentSchool.name : 'Seleccionar Colegio'}</span>
      </button>

      {showSelector && (
        <>
          <div 
            className="modal-backdrop" 
            onClick={() => setShowSelector(false)}
          />
          <div className="workspace-dropdown">
            <div className="workspace-dropdown-header">
              <h3>Cambiar Espacio de Trabajo</h3>
              <p>Selecciona el colegio con el que deseas trabajar</p>
            </div>
            
            {loading ? (
              <div className="workspace-loading">Cargando colegios...</div>
            ) : schools.length === 0 ? (
              <div className="workspace-empty">No hay colegios disponibles</div>
            ) : (
              <div className="workspace-list">
                {schools.map(school => (
                  <button
                    key={school.id}
                    onClick={() => handleSelectSchool(school.id)}
                    className={`workspace-item ${school.id === currentSchoolId ? 'active' : ''}`}
                  >
                    <div className="workspace-item-icon">
                      <Building2 size={24} />
                    </div>
                    <div className="workspace-item-info">
                      <h4>{school.name}</h4>
                      <p>{school.code}</p>
                    </div>
                    {school.id === currentSchoolId && (
                      <Check size={20} className="workspace-item-check" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default WorkspaceSelector;
