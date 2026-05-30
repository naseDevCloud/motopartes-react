/**
 * Formatea una fecha ISO a formato legible
 * @param {string} isoString - Fecha en formato ISO 8601
 * @returns {string} Fecha formateada: "21/05/2026 15:30"
 */
export function FormatDate(isoString) {
    // Validar que la fecha existe
    if (!isoString) return 'Fecha no disponible';
    
    try {
        const date = new Date(isoString);
        
        // Verificar que la fecha sea válida
        if (isNaN(date.getTime())) {
            return 'Fecha inválida';
        }
        
        // Formatear con opciones específicas
        return date.toLocaleString('es-VE', {  // Cambiado a es-VE (Venezuela)
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false  // Formato 24 horas
        }).replace(',', '');  // Quitar la coma entre fecha y hora
        
    } catch (error) {
        console.error('Error formateando fecha:', error);
        return 'Error en fecha';
    }
}

/**
 * Formatea solo la fecha (sin hora)
 * @param {string} isoString - Fecha en formato ISO 8601
 * @returns {string} Fecha formateada: "21/05/2026"
 */
export function FormatDateOnly(isoString) {
    if (!isoString) return '';
    
    try {
        const date = new Date(isoString);
        if (isNaN(date.getTime())) return '';
        
        return date.toLocaleDateString('es-VE', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    } catch {
        return '';
    }
}

/**
 * Formatea solo la hora
 * @param {string} isoString - Fecha en formato ISO 8601
 * @returns {string} Hora formateada: "15:30"
 */
export function FormatTimeOnly(isoString) {
    if (!isoString) return '';
    
    try {
        const date = new Date(isoString);
        if (isNaN(date.getTime())) return '';
        
        return date.toLocaleTimeString('es-VE', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    } catch {
        return '';
    }
}

/**
 * Formatea fecha relativa (ej: "hace 5 minutos", "ayer", etc.)
 * @param {string} isoString - Fecha en formato ISO 8601
 * @returns {string} Tiempo relativo
 */
export function FormatRelativeDate(isoString) {
    if (!isoString) return '';
    
    try {
        const date = new Date(isoString);
        if (isNaN(date.getTime())) return '';
        
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);
        
        if (diffMins < 1) return 'Ahora mismo';
        if (diffMins < 60) return `Hace ${diffMins} minuto(s)`;
        if (diffHours < 24) return `Hace ${diffHours} hora(s)`;
        if (diffDays < 7) return `Hace ${diffDays} día(s)`;
        
        // Si es más de una semana, mostrar fecha normal
        return date.toLocaleDateString('es-VE', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    } catch {
        return '';
    }
}