import { useState, useEffect } from 'react';
import './admindash.css';
import Spinner from '../ui/Spinner';
const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [cotizaciones, setCotizaciones] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        cargarDashboard();
    }, []);

    const cargarDashboard = async () => {
        try {
            const [statsRes, cotizacionesRes] = await Promise.all([
                fetch('http://localhost:8000/tienda/api/dashboard/'),
                fetch('http://localhost:8000/tienda/api/cotizaciones/')
            ]);
            
            const statsData = await statsRes.json();
            const cotizacionesData = await cotizacionesRes.json();
            
            setStats(statsData.stats);
            setCotizaciones(cotizacionesData);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const reenviarCotizacion = async (id) => {
        try {
            const response = await fetch(
                `http://localhost:8000/tienda/api/cotizacion/${id}/reenviar/`,
                { method: 'POST' }
            );
            const data = await response.json();
            alert(data.message || data.error);
            cargarDashboard(); // Recargar
        } catch (error) {
            alert('Error: ' + error.message);
        }
    };

    if (loading) return <Spinner loading={loading}/>;

    return (
        <section className='section-dash'>
    
            <div className="content-dash">
                <h1>Panel de Administración</h1>
                
                {/* Estadísticas */}
                {stats && (
                    <div className="stats-flex">
                        <div className="stat-card">
                            <h3>Total</h3>
                            <span>{stats.total_cotizaciones}</span>
                        </div>
                        <div className="stat-card">
                            <h3>Pendientes</h3>
                            <span className="warning">{stats.pendientes}</span>
                        </div>
                        <div className="stat-card">
                            <h3>Enviadas</h3>
                            <span className="success">{stats.enviadas}</span>
                        </div>
                        <div className="stat-card">
                            <h3>Errores</h3>
                            <span className="error">{stats.errores}</span>
                        </div>
                    </div>
                )}
                
                {/* Tabla de cotizaciones */}
                <div className="container-table">
                    <h2>Cotizaciones Recientes.</h2>
                    <div className='content-table'>
                        <table className='table-admin'>
                            <thead>
                                <tr>
                                    <th>Referencia</th>
                                    <th>Cliente</th>
                                    <th>Total</th>
                                    <th>Estado</th>
                                    <th>Intentos</th>
                                    <th>Acciones</th>
                                
                                </tr>
                                
                            </thead>
                            
                            <tbody>
                                {cotizaciones.map(cot => (
                                    <tr key={cot.id} className={`row-item`}>
                                        <td>{cot.ref_mensaje}</td>
                                        <td>{cot.nombre_carrito}</td>
                                        <td>{cot.total_formateado}</td>
                                        <td>
                                            <span className={`badge badge-${cot.estado_mensaje}`}>
                                                {cot.estado_display}
                                            </span>
                                        </td>
                                        <td>{cot.intentos_envio || 0}</td>
                                        <td>
                                            {cot.estado_mensaje !== 'enviado' && (
                                                <button onClick={() => reenviarCotizacion(cot.id)}>
                                                    Reenviar
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

        </section>
        
    );
};

export default AdminDashboard;