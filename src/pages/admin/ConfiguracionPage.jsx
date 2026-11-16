import React, { useState, useEffect } from 'react';
import { FaMotorcycle, FaTrash, FaPlus, FaBroom, FaExclamationTriangle, FaRobot, FaToggleOn, FaToggleOff, FaBirthdayCake, FaExchangeAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';
import AdminLayout from '../../components/admin/AdminLayout';
import Spinner from '../../components/ui/Spinner';
import { adminApi} from '../../services/adminApi';

const ETIQUETAS_FUENTE = {
    manual: 'manual',
    manual_respaldo: 'manual (respaldo)',
    api: 'API',
    cache: 'caché',
    ultima_conocida: 'última conocida',
    config: 'variable de entorno',
    fallback: 'respaldo',
};

const ConfiguracionPage = () => {
    const [marcas, setMarcas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [n8nActivo, setN8nActivo] = useState(true);
    const [cambiandoN8n, setCambiandoN8n] = useState(false);
    const [porcentajeCumpleanos, setPorcentajeCumpleanos] = useState('0');
    const [guardandoCumpleanos, setGuardandoCumpleanos] = useState(false);
    const [tasaManual, setTasaManual] = useState('0.00');
    const [usarTasaManual, setUsarTasaManual] = useState(false);
    const [guardandoTasa, setGuardandoTasa] = useState(false);
    const [tasaEfectiva, setTasaEfectiva] = useState('');
    const [fuenteTasa, setFuenteTasa] = useState('');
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

    const handleGuardarTasa = async () => {
        const valor = Number(tasaManual);

        if (!Number.isFinite(valor) || valor < 0) {
            toast.warning('Ingresa una tasa válida (mayor o igual a 0)');
            return;
        }

        if (usarTasaManual && valor <= 0) {
            toast.warning('Para usar la tasa manual debes indicar un valor mayor a 0');
            return;
        }

        setGuardandoTasa(true);
        try {
            const res = await adminApi.actualizarTasaBcvConfig({
                tasa_bcv_manual: valor.toFixed(2),
                usar_tasa_manual: usarTasaManual,
            });

            setTasaManual(String(res.tasa_bcv_manual ?? valor.toFixed(2)));
            setUsarTasaManual(Boolean(res.usar_tasa_manual));
            setTasaEfectiva(String(res.tasa_efectiva ?? ''));
            setFuenteTasa(String(res.fuente ?? ''));
            toast.success('Configuración de tasa BCV actualizada');
        } catch (err) {
            toast.error(err.message);
        } finally {
            setGuardandoTasa(false);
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

        adminApi.getTasaBcvConfig()
            .then(data => {
                setTasaManual(String(data.tasa_bcv_manual ?? '0.00'));
                setUsarTasaManual(Boolean(data.usar_tasa_manual));
                setTasaEfectiva(String(data.tasa_efectiva ?? ''));
                setFuenteTasa(String(data.fuente ?? ''));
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

            {/* Sección: Tasa BCV manual */}
            <div className="config-section">
                <div className="config-section-header">
                    <h2><FaExchangeAlt /> Tasa BCV (USD → VES)</h2>
                    <span className="config-count">
                        Efectiva: {tasaEfectiva || '—'}
                        {fuenteTasa ? ` (${ETIQUETAS_FUENTE[fuenteTasa] || fuenteTasa})` : ''}
                    </span>
                </div>

                <div className="config-birthday-card">
                    <div className="config-birthday-info">
                        <p>
                            Fija una tasa manual cuando la API externa falle o
                            quieras priorizar un valor concreto.
                        </p>
                        <small>
                            Si el switch está activo, el checkout y la tienda usan
                            la tasa manual. Si está apagado, se consulta la API y la
                            tasa manual solo se usa como respaldo.
                        </small>

                        {(fuenteTasa === 'fallback' || fuenteTasa === 'config') && (
                            <small className="config-rate-warning">
                                ⚠️ La tasa actual proviene de un valor de respaldo.
                                Configura EXCHANGE_RATE_API_KEY en el backend o activa
                                la tasa manual para usar un valor real.
                            </small>
                        )}
                    </div>

                    <div className="config-birthday-controls">
                        <label className="config-switch">
                            <input
                                type="checkbox"
                                checked={usarTasaManual}
                                onChange={(event) => setUsarTasaManual(event.target.checked)}
                                disabled={guardandoTasa}
                            />
                            <span>Usar tasa manual</span>
                        </label>

                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            inputMode="decimal"
                            value={tasaManual}
                            onChange={(event) => setTasaManual(event.target.value)}
                            disabled={guardandoTasa}
                            aria-label="Tasa BCV manual"
                            placeholder="0.00"
                        />

                        <button
                            className="btn-agregar"
                            onClick={handleGuardarTasa}
                            disabled={guardandoTasa}
                        >
                            {guardandoTasa ? 'Guardando...' : 'Guardar'}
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