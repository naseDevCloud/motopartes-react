/**
 * Utilidades para sanitizar datos y prevenir XSS
 * Se usa en formularios e inputs de usuario
 */

/**
 * Sanitizar texto plano (remover HTML/scripts)
 */
export const sanitizeText = (text) => {
  if (!text) return '';
  
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
};

/**
 * Sanitizar texto para MOSTRARLO como contenido React (no como HTML).
 *
 * React ya escapa por defecto, así que esto es defensa en profundidad:
 * elimina cualquier etiqueta/entidad HTML y caracteres de control para que
 * valores tipo nombre, cédula o teléfono nunca inyecten markup.
 */
export const sanitizeDisplayText = (value, maxLength = 150) => {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
};

/**
 * Sanitizar URL (evitar javascript:)
 */
export const sanitizeUrl = (url) => {
  if (!url) return '';
  
  url = url.trim().toLowerCase();
  
  const dangerousSchemes = ['javascript:', 'data:', 'vbscript:', 'file:'];
  
  if (dangerousSchemes.some(scheme => url.startsWith(scheme))) {
    return '';
  }
  
  return url;
};

/**
 * Validar email
 */
export const isValidEmail = (email) => {
  if (!email) return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email.trim());
};

/**
 * Validar teléfono venezolano
 */
export const isValidVenezuelanPhone = (phone) => {
  if (!phone) return false;
  const cleanPhone = phone.replace(/\s/g, '');
  const phoneRegex = /^(\+?58)?(0412|0414|0416|0424|0426|0212)[0-9]{7}$/;
  return phoneRegex.test(cleanPhone);
};

/**
 * Validar cédula venezolana
 */
export const isValidVenezuelanId = (cedula) => {
  if (!cedula) return false;
  const cedulaRegex = /^[VEJPG][0-9]{5,9}$/i;
  return cedulaRegex.test(cedula.trim());
};

/**
 * Limitar longitud de texto
 */
export const limitTextLength = (text, maxLength = 500) => {
  if (!text) return '';
  return text.substring(0, maxLength);
};

/**
 * Sanitizar objeto completo de formulario
 */
export const sanitizeFormData = (formData) => {
  const sanitized = {};
  
  for (const [key, value] of Object.entries(formData)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeText(value).trim();
    } else if (value === null || value === undefined) {
      sanitized[key] = '';
    } else {
      sanitized[key] = value;
    }
  }
  
  return sanitized;
};