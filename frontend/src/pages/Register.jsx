import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, BookOpen, Key, CheckCircle, XCircle } from 'lucide-react';
import api from '../api/axios';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'teacher',
    accessCode: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [codeVerified, setCodeVerified] = useState(null);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    
    // Resetear verificación si cambia el código
    if (e.target.name === 'accessCode') {
      setCodeVerified(null);
    }
  };

  const verifyAccessCode = async () => {
    if (!formData.accessCode) {
      setError('Ingresa un código de acceso');
      return;
    }

    try {
      setVerifyingCode(true);
      setError('');
      const { data } = await api.post('/schools/verify-access-code', {
        accessCode: formData.accessCode
      });
      
      setCodeVerified({
        valid: true,
        schoolName: data.schoolName,
        role: data.role
      });
      
      // Actualizar el rol automáticamente según el código
      setFormData(prev => ({ ...prev, role: data.role }));
    } catch (err) {
      setCodeVerified({ valid: false });
      setError(err.response?.data?.message || 'Código de acceso inválido');
    } finally {
      setVerifyingCode(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Verificar código para profesores
    if (formData.role === 'teacher') {
      if (!codeVerified?.valid) {
        setError('Debes verificar tu código de acceso primero');
        return;
      }
    }

    setLoading(true);

    try {
      await register(formData);
      navigate('/dashboard');
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <BookOpen size={48} className="auth-icon" />
          <h1>AdminClass</h1>
          <p>Crea tu cuenta</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Nombre Completo</label>
            <input
              type="text"
              name="name"
              className="form-control"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Juan Pérez"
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
              required
              placeholder="tu@email.com"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input
              type="password"
              name="password"
              className="form-control"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={6}
              placeholder="Mínimo 6 caracteres"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Teléfono</label>
            <input
              type="tel"
              name="phone"
              className="form-control"
              value={formData.phone}
              onChange={handleChange}
              placeholder="(123) 456-7890"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Rol</label>
            <select
              name="role"
              className="form-control"
              value={formData.role}
              onChange={handleChange}
              required
              disabled={codeVerified?.valid}
            >
              <option value="teacher">Profesor</option>
              <option value="school_admin">Administrador de Colegio</option>
            </select>
          </div>

          {formData.role === 'teacher' && (
            <div className="form-group">
              <label className="form-label">
                <Key size={16} style={{ display: 'inline', marginRight: '8px' }} />
                Código de Acceso del Colegio
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  name="accessCode"
                  className="form-control"
                  value={formData.accessCode}
                  onChange={handleChange}
                  required
                  placeholder="PROF-XXXX"
                  style={{ textTransform: 'uppercase' }}
                  disabled={codeVerified?.valid}
                />
                <button
                  type="button"
                  onClick={verifyAccessCode}
                  className="btn"
                  disabled={verifyingCode || codeVerified?.valid || !formData.accessCode}
                  style={{
                    minWidth: '100px',
                    background: codeVerified?.valid ? '#10b981' : '#6366f1'
                  }}
                >
                  {verifyingCode ? '...' : codeVerified?.valid ? '✓' : 'Verificar'}
                </button>
              </div>
              {codeVerified?.valid && (
                <div className="alert alert-success" style={{ marginTop: '0.5rem', padding: '0.75rem' }}>
                  <CheckCircle size={16} style={{ display: 'inline', marginRight: '8px' }} />
                  Código válido para: <strong>{codeVerified.schoolName}</strong>
                </div>
              )}
              {codeVerified?.valid === false && (
                <div className="alert alert-error" style={{ marginTop: '0.5rem', padding: '0.75rem' }}>
                  <XCircle size={16} style={{ display: 'inline', marginRight: '8px' }} />
                  Código inválido o expirado
                </div>
              )}
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            <UserPlus size={20} />
            {loading ? 'Registrando...' : 'Registrarse'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión aquí</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
