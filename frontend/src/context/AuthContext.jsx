import { createContext, useState, useContext, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [currentSchoolId, setCurrentSchoolId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedSchoolId = localStorage.getItem('currentSchoolId');
    
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      
      // Si el usuario tiene schoolId, usarlo. Si no, usar el almacenado
      if (userData.schoolId) {
        setCurrentSchoolId(userData.schoolId);
      } else if (storedSchoolId) {
        setCurrentSchoolId(parseInt(storedSchoolId));
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('user', JSON.stringify(data));
      setUser(data);
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Error al iniciar sesión';
    }
  };

  const register = async (userData) => {
    try {
      const { data } = await api.post('/auth/register', userData);
      localStorage.setItem('user', JSON.stringify(data));
      setUser(data);
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Error al registrar usuario';
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('currentSchoolId');
    setUser(null);
    setCurrentSchoolId(null);
  };

  const setCurrentSchool = (schoolId) => {
    setCurrentSchoolId(schoolId);
    localStorage.setItem('currentSchoolId', schoolId.toString());
  };

  const value = {
    user,
    currentSchoolId,
    login,
    register,
    logout,
    setCurrentSchool,
    loading,
    isAuthenticated: !!user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
