import crypto from 'crypto';

/**
 * Genera un código de acceso único para profesores o estudiantes
 * Formato: TCOL-XXXX-YYYY (Teacher) o SCOL-XXXX-YYYY (Student)
 */
export const generateAccessCode = (type = 'teacher') => {
  const prefix = type === 'teacher' ? 'PROF' : 'EST';
  
  // Generar dos segmentos aleatorios
  const segment1 = crypto.randomBytes(2).toString('hex').toUpperCase().substring(0, 4);
  const segment2 = crypto.randomBytes(2).toString('hex').toUpperCase().substring(0, 4);
  
  return `${prefix}-${segment1}-${segment2}`;
};

/**
 * Genera un código corto más fácil de compartir
 * Formato: PROF-ABCD12 o EST-ABCD12
 */
export const generateShortAccessCode = (type = 'teacher') => {
  const prefix = type === 'teacher' ? 'PROF' : 'EST';
  const code = crypto.randomBytes(3).toString('hex').toUpperCase();
  
  return `${prefix}-${code}`;
};

/**
 * Valida el formato de un código de acceso
 */
export const validateAccessCodeFormat = (code) => {
  const pattern = /^(PROF|EST)-[A-F0-9]{4,6}(-[A-F0-9]{4})?$/;
  return pattern.test(code);
};

/**
 * Obtiene el tipo de código (teacher o student)
 */
export const getAccessCodeType = (code) => {
  if (code.startsWith('PROF-')) return 'teacher';
  if (code.startsWith('EST-')) return 'student';
  return null;
};

/**
 * Calcula fecha de expiración (por defecto 1 año)
 */
export const calculateExpiryDate = (months = 12) => {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  return date;
};
