import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Mail, Phone, MapPin, User } from 'lucide-react';
import api from '../api/axios';

const SchoolRegistration = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    // Datos del colegio
    name: '',
    code: '',
    address: '',
    city: '',
    phone: '',
    email: '',
    principal: '',
    // Datos del administrador
    adminName: '',
    adminEmail: '',
    adminPassword: '',
    adminPhone: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        name: formData.name,
        code: formData.code,
        address: formData.address,
        city: formData.city,
        phone: formData.phone,
        email: formData.email,
        principal: formData.principal,
        adminData: {
          name: formData.adminName,
          email: formData.adminEmail,
          password: formData.adminPassword,
          phone: formData.adminPhone
        }
      };

      await api.post('/schools', payload);
      
      alert('¡Colegio registrado exitosamente! Suscripción activa por 1 año.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar colegio');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="school-registration-container">
      <div className="school-registration-card">
        <div className="registration-header">
          <Building2 size={48} className="header-icon" />
          <h1>Registro de Institución Educativa</h1>
          <p>Suscripción anual - $10 USD</p>
          <div className="price-badge">
            ✨ Incluye gestión completa de notas, certificados y reportes
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="registration-form">
          <div className="form-section">
            <h3>📚 Información del Colegio</h3>
            
            <div className="form-group">
              <label className="form-label">Nombre de la Institución *</label>
              <input
                type="text"
                name="name"
                className="form-control"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Ej: Colegio San José"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Código DANE *</label>
                <input
                  type="text"
                  name="code"
                  className="form-control"
                  value={formData.code}
                  onChange={handleChange}
                  required
                  placeholder="123456789"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Ciudad *</label>
                <input
                  type="text"
                  name="city"
                  className="form-control"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  placeholder="Bogotá"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Dirección</label>
              <input
                type="text"
                name="address"
                className="form-control"
                value={formData.address}
                onChange={handleChange}
                placeholder="Calle 123 # 45-67"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Teléfono</label>
                <input
                  type="tel"
                  name="phone"
                  className="form-control"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="(601) 234-5678"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="contacto@colegio.edu.co"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Nombre del Rector *</label>
              <input
                type="text"
                name="principal"
                className="form-control"
                value={formData.principal}
                onChange={handleChange}
                required
                placeholder="Dr. Juan Pérez"
              />
            </div>
          </div>

          <div className="form-section">
            <h3>👤 Datos del Administrador del Sistema</h3>
            
            <div className="form-group">
              <label className="form-label">Nombre Completo *</label>
              <input
                type="text"
                name="adminName"
                className="form-control"
                value={formData.adminName}
                onChange={handleChange}
                required
                placeholder="María González"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input
                  type="email"
                  name="adminEmail"
                  className="form-control"
                  value={formData.adminEmail}
                  onChange={handleChange}
                  required
                  placeholder="admin@colegio.edu.co"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Teléfono</label>
                <input
                  type="tel"
                  name="adminPhone"
                  className="form-control"
                  value={formData.adminPhone}
                  onChange={handleChange}
                  placeholder="300 123 4567"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Contraseña *</label>
              <input
                type="password"
                name="adminPassword"
                className="form-control"
                value={formData.adminPassword}
                onChange={handleChange}
                required
                minLength={6}
                placeholder="Mínimo 6 caracteres"
              />
            </div>
          </div>

          <div className="subscription-info">
            <h4>📋 Información de Suscripción</h4>
            <ul>
              <li>✅ Gestión completa de notas por 4 periodos</li>
              <li>✅ Generación de certificados de estudio</li>
              <li>✅ Generación de excusas</li>
              <li>✅ Plantillas para carga masiva de notas</li>
              <li>✅ Reportes e informes académicos</li>
              <li>✅ Hasta 50 profesores incluidos</li>
              <li>✅ Estudiantes ilimitados</li>
              <li>💰 Valor: $10 USD/año</li>
            </ul>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading ? 'Registrando...' : 'Registrar y Suscribirse ($10/año)'}
          </button>

          <p className="login-link">
            ¿Ya tienes cuenta? <a href="/login">Inicia sesión aquí</a>
          </p>
        </form>
      </div>
    </div>
  );
};

export default SchoolRegistration;
