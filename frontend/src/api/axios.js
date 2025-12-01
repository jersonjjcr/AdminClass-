import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para agregar token y schoolId a todas las peticiones
api.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const currentSchoolId = localStorage.getItem('currentSchoolId');
    
    if (user.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    
    // Para admins globales, enviar el schoolId del workspace actual
    if (currentSchoolId && user.role === 'admin') {
      config.headers['X-School-Context'] = currentSchoolId;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
