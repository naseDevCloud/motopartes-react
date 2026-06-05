// constants/adminConstants.js

/*
  Estados disponibles para las cotizaciones
 */
export const ESTADOS_COTIZACION = [
    { value: 'pendiente', label: 'Pendiente', color: 'warning' },
    { value: 'procesado', label: 'Procesado', color: 'info' },
    { value: 'enviado', label: 'Enviado', color: 'success' },
    { value: 'error_envio', label: 'Error de envío', color: 'danger' },
    { value: 'reintentando', label: 'Reintentando', color: 'warning' },
    { value: 'entregado', label: 'Entregado', color: 'success' },
    { value: 'cancelado', label: 'Cancelado', color: 'secondary' },
];

/*
  Configuración de las tarjetas de estadísticas
 */
export const STATS_CONFIG = [
    { key: 'total_cotizaciones', label: 'Total', icon: '📊', className: 'total' },
    { key: 'pendientes', label: 'Pendientes', icon: '⏳', className: 'pendiente' },
    { key: 'enviadas', label: 'Enviadas', icon: '✅', className: 'enviado' },
    { key: 'errores', label: 'Errores', icon: '❌', className: 'error' },
    { key: 'hoy', label: 'Hoy', icon: '📅', className: 'hoy' },
];

/*
  Opciones del sidebar
 */
export const SIDEBAR_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: 'FaChartBar' },
    { id: 'cotizaciones', label: 'Cotizaciones', icon: 'FaBox' },
    { id: 'productos', label: 'Productos', icon: 'FaEdit' },
    { id: 'configuracion', label: 'Configuración', icon: 'FaCog' },
];