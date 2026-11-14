import React, { useState, useEffect } from 'react';
import { FaMotorcycle, FaTrash, FaPlus, FaBroom, FaExclamationTriangle, FaRobot, FaToggleOn, FaToggleOff, FaBirthdayCake } from 'react-icons/fa';
import { toast } from 'react-toastify';
import AdminLayout from '../../components/admin/AdminLayout';
import Spinner from '../../components/ui/Spinner';
import { adminApi} from '../../services/adminApi';

const ConfiguracionPage = () => {
    const [marcas, setMarcas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [n8nActivo, setN8nActivo] = useState(true);
    const [cambiandoN8n, setCambiandoN8n] = useState(false);
    const [porcentajeCumpleanos, setPorcentajeCumpleanos] = useState('0');
    const [guardandoCumpleanos, setGuardandoCumpleanos] = useState(false);
    const [nuevaMarca, setNuevaMarca] = useState('');
    const [nuevoModelo, setNuevoModelo] = useState({ marca: '', modelo: '', año: '' });
    const [carritosAntiguos, setCarritosAntiguos] = useState(0);
    const [limpiando, setLimpiando] = useState(false);

    const handleToggleN8n = async () => {
        setCambiandoN8n(true);
        try {
            const res = await adminApi.toggleN8nConfig();
            setN8nActivo(res.n8n_activo);
            toast.success(res.message);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setCambiandoN8n(false);
        }
    };

    const handleGuardarDescuentoCumpleanos = async () => {
        const valor = Number(porcentajeCumpleanos);

        if (!Number.isFinite(valor) || valor < 0 || valor > 100) {
            toast.warning('Ingresa un porcentaje entre 0 y 100');
            return;
        }

        setGuardandoCumpleanos(true);
        try {
            const res = await adminApi.actualizarDescuentoCumpleanos(valor.toFixed(2));
            setPorcentajeCumpleanos(
                String(res.porcentaje_descuento_cumpleanos ?? valor.toFixed(2))
            );
            toast.success('Descuento de cumpleaños actualizado');
        } catch (err) {
            toast.error(err.message);
        } finally {
            setGuardandoCumpleanos(false);
        }
    };

    const cargarDatos = async () => {
        try {
            const [marcasData, carritosData] = await Promise.all([
                adminApi.getMarcas(),
                adminApi.getCarritosAntiguos(),
            ]);
            setMarcas(marcasData.marcas || []);
            setCarritosAntiguos(carritosData.total_carritos_antiguos || 0);
        } catch (err) {
            toast.error('Error al cargar datos');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // cargarDatos es un cargador async: sus setState ocurren después
        // del primer await, no de forma síncrona en el efecto.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        cargarDatos();

        adminApi.getN8nStatus()
            .then(data => setN8nActivo(data.is_active))
            .catch(console.error);

        adminApi.getConfiguracionSistema()
            .then(data => {
                setPorcentajeCumpleanos(
                    String(data.porcentaje_descuento_cumpleanos ?? '0')
                );
            })
            .catch(console.error);
    }, []);

    const handleCrearMarca = async () => {
        if (!nuevaMarca.trim()) {
            toast.warning('Ingresa el nombre de la marca');
            return;
        }
        try {
            await adminApi.crearMarca(nuevaMarca.trim());
            toast.success(`✅ Marca "${nuevaMarca}" creada`);
            setNuevaMarca('');
            cargarDatos();
        } catch (err) {
            toast.error(`❌ ${err.message}`);
        }
    };

    const handleEliminarMarca = async (marca) => {
        if (!confirm(`¿Eliminar la marca "${marca}" y TODOS sus modelos?`)) return;
        try {
            await adminApi.eliminarMarca(marca);
            toast.success(`✅ Marca "${marca}" eliminada`);
            cargarDatos();
        } catch (err) {
            toast.error(`❌ ${err.message}`);
        }
    };

    const handleCrearModelo = async () => {
        if (!nuevoModelo.marca || !nuevoModelo.modelo) {
            toast.warning('Selecciona marca e ingresa el modelo');
            return;
        }
        try {
            await adminApi.crearModelo(nuevoModelo.marca, nuevoModelo.modelo, nuevoModelo.año || '2026');
            toast.success(`✅ Modelo "${nuevoModelo.modelo}" creado`);
            setNuevoModelo({ marca: '', modelo: '', año: '' });
            cargarDatos();
        } catch (err) {
            toast.error(`❌ ${err.message}`);
        }
    };

    const handleLimpiarCarritos = async () => {
        if (!confirm(`¿Eliminar ${carritosAntiguos} carrito(s) no procesados?`)) return;
        setLimpiando(true);
        try {
            const result = await adminApi.limpiarCarritos();
            toast.success(`🧹 ${result.message}`);
            cargarDatos();
        } catch (err) {
            toast.error(`❌ ${err.message}`);
        } finally {
            setLimpiando(false);
        }
    };

    if (loading) return <AdminLayout><Spinner loading={loading} /></AdminLayout>;

    return (
        <AdminLayout>
            <div className="dash-header">
                <h1>Configuración</h1>
            </div>

            {/* Sección: n8n activo / desactivado */}
            <div className="config-section">
                <div className="config-section-header">
                    <h2><FaRobot /> Automatización de WhatsApp (N8N)</h2>
                </div>
                <div className="limpieza-card" style={{ background: n8nActivo ? 'rgba(39, 174, 96, 0.1)' : 'rgba(231, 76, 60, 0.1)', borderColor: n8nActivo ? '#27ae60' : '#e74c3c' }}>
                    <div style={{ fontSize: '2.5rem', color: n8nActivo ? '#27ae60' : '#e74c3c' }}>
                        {n8nActivo ? <FaToggleOn /> : <FaToggleOff />}
                    </div>
                    <div className="limpieza-info">
                        <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>
                            Estado actual: <strong>{n8nActivo ? 'Activo' : 'Desactivado'}</strong>
                        </p>
                        <small>
                            {n8nActivo 
                                ? 'Las cotizaciones se envían automáticamente por WhatsApp. El cliente recibe un mensaje del bot.' 
                                : 'Las cotizaciones NO se enviarán solas. Se le mostrará al cliente un enlace para que hable directamente contigo por WhatsApp.'}
                        </small>
                    </div>
                    <button 
                        className={n8nActivo ? "btn-eliminar" : "btn-limpiar"} 
                        onClick={handleToggleN8n}
                        disabled={cambiandoN8n}
                        style={{ padding: '1rem 2rem', minWidth: '200px' }}
                    >
                        {cambiandoN8n ? 'Cambiando...' : (n8nActivo ? 'Apagar Automatización' : 'Encender Automatización')}
                    </button>
                </div>
            </div>

            {/* Sección: Descuento de cumpleaños */}
            <div className="config-section">
                <div className="config-section-header">
                    <h2><FaBirthdayCake /> Descuento de cumpleaños</h2>
                    <span className="config-count">
                        {Number(porcentajeCumpleanos || 0).toFixed(2)}%
                    </span>
                </div>

                <div className="config-birthday-card">
                    <div className="config-birthday-info">
                        <p>
                            Porcentaje global que se aplica a la cotización de los
                            clientes que cumplen años hoy.
                        </p>
                        <small>
                            0 = sin descuento. Solo afecta a las cotizaciones nuevas.
                        </small>
                    </div>

                    <div className="config-birthday-controls">
                        <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            inputMode="decimal"
                            value={porcentajeCumpleanos}
                            onChange={(event) => setPorcentajeCumpleanos(event.target.value)}
                            disabled={guardandoCumpleanos}
                            aria-label="Porcentaje de descuento de cumpleaños"
                        />
                        <button
                            className="btn-agregar"
                            onClick={handleGuardarDescuentoCumpleanos}
                            disabled={guardandoCumpleanos}
                        >
                            {guardandoCumpleanos ? 'Guardando...' : 'Guardar'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Sección: Marcas de Moto */}
            <div className="config-section">
                <div className="config-section-header">
                    <h2><FaMotorcycle /> Marcas de Moto</h2>
                    <span className="config-count">{marcas.length} marcas</span>
                </div>

                {/* Agregar nueva marca */}
                <div className="config-add-row">
                    <input
                        type="text"
                        placeholder="Nueva marca (ej: Yamaha)"
                        value={nuevaMarca}
                        onChange={(e) => setNuevaMarca(e.target.value)}
                    />
                    <button className="btn-agregar" onClick={handleCrearMarca}>
                        <FaPlus /> Agregar
                    </button>
                </div>

                {/* Lista de marcas */}
                <div className="marcas-grid">
                    {marcas.map((marca) => (
                        <div key={marca} className="marca-card">
                            <span className="marca-nombre">{marca}</span>
                            <button 
                                className="btn-eliminar"
                                onClick={() => handleEliminarMarca(marca)}
                                title={`Eliminar ${marca}`}
                            >
                                <FaTrash />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Sección: Modelos de Moto */}
            <div className="config-section">
                <div className="config-section-header">
                    <h2><FaMotorcycle /> Modelos de Moto</h2>
                </div>

                {/* Agregar nuevo modelo */}
                <div className="config-add-row">
                    <select
                        value={nuevoModelo.marca}
                        onChange={(e) => setNuevoModelo(prev => ({ ...prev, marca: e.target.value }))}
                    >
                        <option value="">Seleccionar marca</option>
                        {marcas.map((marca) => (
                            <option key={marca} value={marca}>{marca}</option>
                        ))}
                    </select>
                    <input
                        type="text"
                        placeholder="Modelo (ej: SBR)"
                        value={nuevoModelo.modelo}
                        onChange={(e) => setNuevoModelo(prev => ({ ...prev, modelo: e.target.value }))}
                    />
                    <input
                        type="text"
                        placeholder="Año (ej: 2020-2026)"
                        value={nuevoModelo.año}
                        onChange={(e) => setNuevoModelo(prev => ({ ...prev, año: e.target.value }))}
                    />
                    <button className="btn-agregar" onClick={handleCrearModelo}>
                        <FaPlus /> Agregar
                    </button>
                </div>
            </div>

            {/* Sección: Limpieza de Carritos */}
            <div className="config-section">
                <div className="config-section-header">
                    <h2><FaBroom /> Limpieza de Carritos</h2>
                </div>

                <div className="limpieza-card">
                    <FaExclamationTriangle className="icon-warning" />
                    <div className="limpieza-info">
                        <p>
                            Hay <strong>{carritosAntiguos}</strong> carrito(s) no procesados 
                            con más de 2 días de antigüedad.
                        </p>
                        <small>Estos carritos ocupan espacio en la base de datos.</small>
                    </div>
                    <button 
                        className="btn-limpiar"
                        onClick={handleLimpiarCarritos}
                        disabled={limpiando || carritosAntiguos === 0}
                    >
                        <FaBroom /> {limpiando ? 'Limpiando...' : 'Limpiar Carritos'}
                    </button>
                </div>
            </div>
        </AdminLayout>
    );
};

export default ConfiguracionPage;