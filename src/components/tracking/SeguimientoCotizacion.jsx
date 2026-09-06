import { useState } from 'react';
import { FaSearch, FaRedo, FaWhatsapp, FaExclamationTriangle, FaClock, FaCheckCircle } from 'react-icons/fa';
import '../../styles/tracking/seguimiento.css';
import { FormatDate, FormatDateOnly, FormatRelativeDate } from '../../hooks/FormatDate';
import { BASE_URL } from '../../services/api';

const SeguimientoCotizacion = () => {
  const [tipoBusqueda, setTipoBusqueda] = useState('cedula');
  const [valorBusqueda, setValorBusqueda] = useState('');
  const [resultados, setResultados] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cotizacionSeleccionada, setCotizacionSeleccionada] = useState(null);

  const buscarCotizaciones = async (e) => {
    e.preventDefault();
    
    if (!valorBusqueda.trim()) {
      setError('Ingresa un valor para buscar');
      return;
    }

    setLoading(true);
    setError(null);
    setResultados(null);
    setCotizacionSeleccionada(null);

    try {
      const params = new URLSearchParams();
      
      // Normalizar cédula: si no tiene "V" al inicio, agregarla
      let valor = valorBusqueda.trim();
      if (tipoBusqueda === 'cedula') {
        valor = valor.toUpperCase();
        if (!valor.startsWith('V')) {
          valor = 'V' + valor;
        }
      }
      
      params.append(tipoBusqueda, valor);
      
      const response = await fetch(
        `${BASE_URL}/buscar-cotizacion/?${params.toString()}`
      );
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Cotización no encontrada');
      }
      
      setResultados(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const abrirWhatsApp = async (referencia, telefono) => {
    setLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/reenviar-cliente/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ referencia, telefono })
      });

      const data = await response.json();

      if (response.ok && data.whatsapp_link) {
        window.open(data.whatsapp_link, '_blank');
      } else {
        alert(data.error || 'Error al generar el enlace');
      }
    } catch (err) {
      alert('Error de conexión: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getEstadoIcon = (estado) => {
    switch (estado) {
      case 'pendiente':
      case 'procesado':
      case 'reintentando':
        return <FaClock className="icon-pendiente" />;
      case 'enviado':
        return <FaCheckCircle className="icon-enviado" />;
      case 'error_envio':
        return <FaExclamationTriangle className="icon-error" />;
      default:
        return null;
    }
  };

  const getEstadoBadge = (estado, display) => {
    const badges = {
      pendiente: 'badge-pendiente',
      procesado: 'badge-procesado',
      enviado: 'badge-enviado',
      error_envio: 'badge-error',
      reintentando: 'badge-reintentando'
    };
    
    return (
      <span className={`estado-badge ${badges[estado] || ''}`}>
        {getEstadoIcon(estado)}
        {display || estado}
      </span>
    );
  };

  // Verificación segura de criterio_busqueda
  const criterioBusqueda = resultados?.criterio_busqueda || {};

  return (
    <section className='seguimiento-section'>
      <div className="seguimiento-container">
        <div className="seguimiento-header">
          <h2>Seguimiento de Cotización</h2>
          <p><span className='sangria'>B</span>usca tus cotizaciones por referencia, cédula o número de teléfono.</p>
        </div>

        {/* Formulario de búsqueda */}
        <div className="busqueda-card">
          <form onSubmit={buscarCotizaciones} className="busqueda-form">
            <div className="tipo-busqueda">
              <button
                type="button"
                className={`btn-tipo ${tipoBusqueda === 'referencia' ? 'active' : ''}`}
                onClick={() => {
                  setTipoBusqueda('referencia');
                  setValorBusqueda('');
                  setError(null);
                }}
              >
                Por Referencia
              </button>
              <button
                type="button"
                className={`btn-tipo ${tipoBusqueda === 'cedula' ? 'active' : ''}`}
                onClick={() => {
                  setTipoBusqueda('cedula');
                  setValorBusqueda('');
                  setError(null);
                }}
              >
                Por Cédula
              </button>
              <button
                type="button"
                className={`btn-tipo ${tipoBusqueda === 'telefono' ? 'active' : ''}`}
                onClick={() => {
                  setTipoBusqueda('telefono');
                  setValorBusqueda('');
                  setError(null);
                }}
              >
                Por Teléfono
              </button>
            </div>

            <div className="input-busqueda">
              <input
                type="text"
                value={valorBusqueda}
                onChange={(e) => setValorBusqueda(e.target.value)}
                placeholder={
                  tipoBusqueda === 'referencia' ? 'Ej: COT-ABC12345' :
                  tipoBusqueda === 'cedula' ? 'Ej: V12345678 o 12345678' :
                  'Ej: 04121234567'
                }
                required
              />
              <button type="submit" disabled={loading} className="btn-buscar">
                <FaSearch />
                {loading ? 'Buscando...' : 'Buscar'}
              </button>
            </div>
          </form>
        </div>

        {/* Mensajes de error */}
        {error && (
          <div className="alert alert-error">
            <FaExclamationTriangle />
            <div>
              <strong>No encontrado</strong>
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Resultados de búsqueda */}
        {resultados && (
          <div className="resultados-container">
            <div className="resultados-header">
              <h3>
                Resultados de búsqueda
                {criterioBusqueda.cedula && ` por cédula: ${criterioBusqueda.cedula}`}
                {criterioBusqueda.telefono && ` por teléfono: ${criterioBusqueda.telefono}`}
                {criterioBusqueda.referencia && ` por referencia: ${criterioBusqueda.referencia}`}
              </h3>
              <span className="total-badge">
                {resultados.total_cotizaciones} cotización(es) encontrada(s)
              </span>
            </div>

            {/* Resumen agrupado */}
            {resultados.cotizaciones_agrupadas && (
              <div className="resumen-agrupado">
                {resultados.cotizaciones_agrupadas.pendientes?.length > 0 && (
                  <div className="grupo-card grupo-pendiente">
                    <h4>⏳ En Proceso ({resultados.cotizaciones_agrupadas.pendientes.length})</h4>
                    <p>Estas cotizaciones están siendo procesadas</p>
                  </div>
                )}
                {resultados.cotizaciones_agrupadas.enviadas?.length > 0 && (
                  <div className="grupo-card grupo-enviado">
                    <h4>✅ Enviadas ({resultados.cotizaciones_agrupadas.enviadas.length})</h4>
                    <p>Estas cotizaciones ya fueron enviadas a tu WhatsApp</p>
                  </div>
                )}
                {resultados.cotizaciones_agrupadas.con_error?.length > 0 && (
                  <div className="grupo-card grupo-error">
                    <h4>❌ Con Error ({resultados.cotizaciones_agrupadas.con_error.length})</h4>
                    <p>Estas cotizaciones tuvieron problemas al enviarse</p>
                  </div>
                )}
              </div>
            )}

            {/* Lista de cotizaciones */}
            <div className="cotizaciones-list">
              {resultados.cotizaciones?.map((cotizacion) => (
                <div 
                  key={cotizacion.id} 
                  className={`cotizacion-card ${cotizacionSeleccionada?.id === cotizacion.id ? 'selected' : ''}`}
                  onClick={() => setCotizacionSeleccionada(
                    cotizacionSeleccionada?.id === cotizacion.id ? null : cotizacion
                  )}
                >
                  <div className="cotizacion-header">
                    <div className="referencia">
                      <strong>{cotizacion.ref_mensaje}</strong>
                      <span className="fecha">{FormatDate(cotizacion.fecha_formateada || cotizacion.creado_el)}</span>
                    </div>
                    {getEstadoBadge(cotizacion.estado_mensaje, cotizacion.estado_display)}
                  </div>

                  <div className="cotizacion-body">
                    <div className="info-row">
                      <span>Total:</span>
                      <strong>{cotizacion.total_formateado}</strong>
                    </div>
                    <div className="info-row">
                      <span>Cliente: </span>
                      <span>{cotizacion.nombre_carrito}</span>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="cotizacion-acciones">
                    {cotizacion.estado_mensaje !== 'enviado' && (
                      <button
                        className="btn-whatsapp"
                        onClick={(e) => {
                          e.stopPropagation();
                          abrirWhatsApp(cotizacion.ref_mensaje, cotizacion.telefono_carrito);
                        }}
                        disabled={loading}
                      >
                        <FaWhatsapp /> Consultar por WhatsApp
                      </button>
                    )}
                  </div>

                  {/* Detalles expandidos */}
                  {cotizacionSeleccionada?.id === cotizacion.id && (
                    <div className="cotizacion-detalles">
                      <h4>Detalles de la Cotización</h4>
                      
                      <div className="detalles-grid">
                        <div className="detalle-item">
                          <span className="label">Referencia:</span>
                          <span>{cotizacion.ref_mensaje}</span>
                        </div>
                        <div className="detalle-item">
                          <span className="label">Cliente:</span>
                          <span>{cotizacion.nombre_carrito}</span>
                        </div>
                        <div className="detalle-item">
                          <span className="label">Cédula:</span>
                          <span>{cotizacion.cedula_carrito}</span>
                        </div>
                        <div className="detalle-item">
                          <span className="label">Teléfono:</span>
                          <span>{cotizacion.telefono_carrito}</span>
                        </div>
                        <div className="detalle-item">
                          <span className="label">Total USD:</span>
                          <strong>{cotizacion.total_formateado}</strong>
                        </div>
                        <div className="detalle-item">
                          <span className="label">Método de Pago:</span>
                          <span>{cotizacion.metodo_pago}</span>
                        </div>
                        <div className="detalle-item">
                          <span className="label">Método de Envio:</span>
                          <span>{cotizacion.metodo_envio}</span>
                        </div>
                        <div className="detalle-item">
                          <span className="label">Intentos de envío:</span>
                          <span>{cotizacion.intentos_envio || 0}</span>
                        </div>
                        <div className="detalle-item">
                          <span className="label">Estado:</span>
                          {getEstadoBadge(cotizacion.estado_mensaje, cotizacion.estado_display)}
                        </div>
                      </div>

                      {cotizacion.ultimo_error && (
                        <div className="error-detalle">
                          <strong>Último error:</strong>
                          <p>{cotizacion.ultimo_error}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default SeguimientoCotizacion;