import { useState, useEffect } from 'react';
import { Copy, RefreshCw, Key, Users, GraduationCap, Calendar, CheckCircle } from 'lucide-react';
import api from '../api/axios';

const AccessCodesManager = ({ schoolId }) => {
  const [codes, setCodes] = useState(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(null);
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    if (schoolId) {
      fetchAccessCodes();
    }
  }, [schoolId]);

  const fetchAccessCodes = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/schools/${schoolId}/access-codes`);
      setCodes(data);
    } catch (error) {
      console.error('Error al cargar códigos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerateCode = async () => {
    if (!confirm('¿Regenerar código de profesores? El código anterior dejará de funcionar.')) {
      return;
    }

    try {
      setRegenerating('teacher');
      const { data } = await api.post(`/schools/${schoolId}/regenerate-code`, { type: 'teacher' });
      
      // Actualizar el código
      setCodes(prev => ({
        ...prev,
        teacherAccessCode: data.code,
        expiresAt: data.expiresAt
      }));

      alert('Código regenerado exitosamente');
    } catch (error) {
      alert('Error al regenerar código: ' + (error.response?.data?.message || error.message));
    } finally {
      setRegenerating(null);
    }
  };

  const copyToClipboard = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      setTimeout(() => setCopied(null), 2000);
    } catch (error) {
      alert('Error al copiar');
    }
  };

  const formatExpiryDate = (date) => {
    if (!date) return 'Sin expiración';
    const expiry = new Date(date);
    const now = new Date();
    const isExpired = expiry < now;
    
    return (
      <span className={isExpired ? 'text-red-600 font-semibold' : 'text-green-600'}>
        {isExpired ? '⚠️ Expirado' : '✓ Válido'} hasta {expiry.toLocaleDateString('es-ES')}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="access-codes-loading">
        <div className="spinner"></div>
        <p>Cargando códigos de acceso...</p>
      </div>
    );
  }

  if (!codes) {
    return null;
  }

  return (
    <div className="access-codes-manager">
      <div className="access-codes-header">
        <Key size={28} />
        <div>
          <h2>Código de Acceso para Profesores</h2>
          <p>Comparte este código para que los profesores se registren en la plataforma</p>
        </div>
      </div>

      <div className="access-codes-grid">
        {/* Código de Profesores */}
        <div className="access-code-card teacher">
          <div className="access-code-icon">
            <GraduationCap size={32} />
          </div>
          <div className="access-code-content">
            <h3>Código de Profesores</h3>
            <div className="access-code-value">
              <code>{codes.teacherAccessCode || 'No disponible'}</code>
              <button 
                onClick={() => copyToClipboard(codes.teacherAccessCode, 'teacher')}
                className="copy-btn"
                title="Copiar código"
              >
                {copied === 'teacher' ? <CheckCircle size={18} /> : <Copy size={18} />}
              </button>
            </div>
            <div className="access-code-info">
              <Calendar size={16} />
              {formatExpiryDate(codes.expiresAt)}
            </div>
            <button
              onClick={handleRegenerateCode}
              disabled={regenerating === 'teacher'}
              className="regenerate-btn"
            >
              <RefreshCw size={16} className={regenerating === 'teacher' ? 'spinning' : ''} />
              {regenerating === 'teacher' ? 'Regenerando...' : 'Regenerar Código'}
            </button>
          </div>
        </div>
      </div>

      <div className="access-codes-instructions">
        <h3>📋 Instrucciones de Uso</h3>
        <ol>
          <li>Comparte el código de <strong>profesores</strong> con los docentes que necesiten acceso</li>
          <li>Los profesores usarán este código al registrarse en la plataforma</li>
          <li>El código es válido hasta la fecha de expiración mostrada</li>
          <li>Puedes regenerar el código en cualquier momento si es necesario</li>
        </ol>
      </div>
    </div>
  );
};

export default AccessCodesManager;
