import React, { useEffect, useMemo, useState } from 'react';  
import {
    FaCheckCircle,
    FaCopy,
    FaLock,
    FaPlus,
    FaTrash,
    FaWhatsapp,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import ClienteSearchInput from './ClienteSearchInput';
import { adminApi } from '../../services/adminApi';
import useVESPrice from '../../hooks/useVESPrice';
import generarMensajeCotizacion from '../../utils/generateCotizacionMenssage';

const crearItemVacio = () => ({
    key: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    producto_id: '',
    variante_elegida: '',
    cantidad: 1,
    tipo_precio_elegido: 'normal',
});

const variantesDisponibles = (producto) => (
    (producto?.variantes || []).filter((variante) => variante.disponible !== false)
);

const tipoPrecioPorDefecto = (producto) => {
    const opciones = producto?.opciones_precio || [];
    if (opciones.length === 0) return 'normal';
    if (opciones.some((opcion) => opcion.tipo === 'normal')) return 'normal';
    return opciones[0].tipo;
};

const formInicial = {
    nombre_carrito: '',
    cedula_carrito: '',
    telefono_carrito: '',
    metodo_pago: 'efectivo',
    metodo_envio: 'delivery',
};

/**
 * Formulario completo de creación manual de cotizaciones.
 
 * Secciones: Datos del Cliente (buscador registrado + datos manuales),
 * Productos (tabla con variante) y Resumen (totales + acciones).
 */
const CotizacionManualForm = () => {
    const [productos, setProductos] = useState([]);
    const [cargandoProductos, setCargandoProductos] = useState(true);
    const [cliente, setCliente] = useState(null);
    const [formData, setFormData] = useState(formInicial);
    const [items, setItems] = useState([crearItemVacio()]);
    const [creando, setCreando] = useState(false);
    const [cotizacionCreada, setCotizacionCreada] = useState(null);

    const { vesRate, convertUSDtoVES } = useVESPrice();

    useEffect(() => {
        let cancelado = false;

        adminApi.getListaProductosAdmin()
            .then((data) => {
                if (!cancelado) setProductos(Array.isArray(data) ? data : []);
            })
            .catch(() => {
                if (!cancelado) toast.error('No se pudieron cargar los productos');
            })
            .finally(() => {
                if (!cancelado) setCargandoProductos(false);
            });

        return () => {
            cancelado = true;
        };
    }, []);

    const productosPorId = useMemo(
        () => new Map(productos.map((producto) => [producto.id, producto])),
        [productos],
    );

    const obtenerProducto = (item) => (
        productosPorId.get(Number(item.producto_id))
    );

    const obtenerPrecio = (item) => {
        const producto = obtenerProducto(item);
        if (!producto) return 0;

        const opcion = (producto.opciones_precio || []).find(
            (precio) => precio.tipo === item.tipo_precio_elegido,
        );

        return Number(
            opcion?.precio
            ?? producto.precio_actual
            ?? producto.precio_producto
            ?? 0,
        );
    };

    const totalUsd = items.reduce(
        (total, item) => total + (obtenerPrecio(item) * (Number(item.cantidad) || 0)),
        0,
    );
    const totalUnidades = items.reduce(
        (total, item) => total + (Number(item.cantidad) || 0),
        0,
    );
    const conversionBs = convertUSDtoVES(totalUsd);
    const totalBs = conversionBs?.formattedVES ?? null;
    // Sin tasa no se puede cotizar en Bs: se bloquea el guardado.
    const tasaDisponible = Boolean(vesRate) && Number(vesRate) > 0;

    // El nombre siempre viene del perfil. Cédula y teléfono solo se bloquean
    // si el perfil realmente los tiene; si faltan, el admin puede completarlos.
    const cedulaBloqueada = Boolean(cliente && cliente.cedula);
    const telefonoBloqueado = Boolean(cliente && cliente.telefono);

    const handleChangeForm = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSeleccionarCliente = (clienteSeleccionado) => {
        setCliente(clienteSeleccionado);
        setFormData((prev) => ({
            ...prev,
            nombre_carrito: clienteSeleccionado.nombre_completo || '',
            cedula_carrito: clienteSeleccionado.cedula || '',
            telefono_carrito: clienteSeleccionado.telefono || '',
        }));
    };

    const handleQuitarCliente = () => {
        setCliente(null);
        setFormData((prev) => ({
            ...prev,
            nombre_carrito: '',
            cedula_carrito: '',
            telefono_carrito: '',
        }));
    };

    const handleItemChange = (index, campo, valor) => {
        setItems((prev) => prev.map((item, posicion) => (
            posicion === index ? { ...item, [campo]: valor } : item
        )));
    };

    const handleProductoChange = (index, valor) => {
        setItems((prev) => prev.map((item, posicion) => {
            if (posicion !== index) return item;

            const producto = productosPorId.get(Number(valor));
            const variantes = variantesDisponibles(producto);

            return {
                ...item,
                producto_id: valor,
                variante_elegida: variantes.length === 1
                    ? variantes[0].nombre_variante
                    : '',
                tipo_precio_elegido: tipoPrecioPorDefecto(producto),
            };
        }));
    };

    const agregarItem = () => {
        setItems((prev) => [...prev, crearItemVacio()]);
    };

    const eliminarItem = (index) => {
        setItems((prev) => (
            prev.length === 1
                ? [crearItemVacio()]
                : prev.filter((_, posicion) => posicion !== index)
        ));
    };

    const validarFormulario = () => {
        if (
            !formData.nombre_carrito.trim()
            || !formData.cedula_carrito.trim()
            || !formData.telefono_carrito.trim()
        ) {
            toast.error('Completa nombre, cédula y teléfono del cliente');
            return false;
        }

        for (const item of items) {
            const producto = obtenerProducto(item);

            if (!producto) {
                toast.error('Selecciona un producto en todas las filas');
                return false;
            }

            const variantes = variantesDisponibles(producto);
            if (variantes.length > 0 && !item.variante_elegida) {
                toast.error(`Selecciona la variante de "${producto.nombre_producto}"`);
                return false;
            }

            if (!Number(item.cantidad) || Number(item.cantidad) < 1) {
                toast.error('La cantidad debe ser al menos 1');
                return false;
            }
        }

        const combinaciones = new Set();
        for (const item of items) {
            const combinacion = `${item.producto_id}::${item.variante_elegida || ''}`;
            if (combinaciones.has(combinacion)) {
                toast.error('Hay filas repetidas del mismo producto y variante');
                return false;
            }
            combinaciones.add(combinacion);
        }

        return true;
    };

    const copiarMensaje = (cotizacion) => {
        if (!navigator.clipboard?.writeText) {
            toast.error('Tu navegador no permite copiar automáticamente');
            return;
        }

        const mensaje = generarMensajeCotizacion(cotizacion);
        navigator.clipboard.writeText(mensaje)
            .then(() => toast.success('📋 Mensaje copiado al portapapeles'))
            .catch(() => toast.error('No se pudo copiar el mensaje'));
    };

    const construirCotizacionParaCopiar = (data) => ({
        ref_mensaje: data.ref_mensaje,
        nombre_carrito: data.cliente?.nombre_carrito ?? formData.nombre_carrito,
        cedula_carrito: data.cliente?.cedula_carrito ?? formData.cedula_carrito,
        telefono_carrito: data.cliente?.telefono_carrito ?? formData.telefono_carrito,
        metodo_pago: formData.metodo_pago,
        metodo_envio: formData.metodo_envio,
        total_pagar: data.total_usd,
        total_pagar_bs: data.total_pagar_bs,
        items: items.map((item) => {
            const producto = obtenerProducto(item);
            const precio = obtenerPrecio(item);
            const cantidad = Number(item.cantidad) || 0;

            return {
                producto: producto?.nombre_producto || '',
                codigo_producto: producto?.codigo_producto,
                variante_elegida: item.variante_elegida || null,
                cantidad,
                precio_unitario: precio.toFixed(2),
                subtotal: (precio * cantidad).toFixed(2),
                tipo_precio_elegido: item.tipo_precio_elegido,
                es_pago_efectivo: item.tipo_precio_elegido === 'oferta_usd',
            };
        }),
    });

    const limpiarFormulario = () => {
        setCliente(null);
        setFormData(formInicial);
        setItems([crearItemVacio()]);
    };

    const handleCrearCotizacion = async (event, enviarN8n) => {
        if (event?.preventDefault) event.preventDefault();
        if (creando || !validarFormulario()) return;

        if (!tasaDisponible) {
            toast.warning(
                'La tasa de cambio no está disponible. Actívala en Configuración '
                + '(Tasa BCV Manual) o espera a que la API responda.',
            );
            return;
        }

        setCreando(true);

        try {
            const data = await adminApi.crearCotizacionManual({
                usuario_id: cliente?.id ?? null,
                nombre_carrito: formData.nombre_carrito.trim(),
                cedula_carrito: formData.cedula_carrito.trim(),
                telefono_carrito: formData.telefono_carrito.trim(),
                metodo_pago: formData.metodo_pago,
                metodo_envio: formData.metodo_envio,
                items: items.map((item) => ({
                    producto_id: Number(item.producto_id),
                    cantidad: Number(item.cantidad),
                    tipo_precio_elegido: item.tipo_precio_elegido,
                    variante_elegida: item.variante_elegida || null,
                })),
                tasa_bcv: Number(vesRate) || 0,
                total_pagar_bs: Number(totalBs) || 0,
                enviar_n8n: enviarN8n,
            });

            const cotizacionParaCopiar = construirCotizacionParaCopiar(data);
            setCotizacionCreada(cotizacionParaCopiar);

            if (enviarN8n) {
                toast.success('Cotización creada y enviada a WhatsApp');
            } else {
                toast.success('Cotización guardada (sin enviar)');
                copiarMensaje(cotizacionParaCopiar);
            }

            limpiarFormulario();
        } catch (err) {
            toast.error(err.message || 'No se pudo crear la cotización');
        } finally {
            setCreando(false);
        }
    };

    return (
        <form
            className="cm-form"
            onSubmit={(event) => handleCrearCotizacion(event, true)}
        >
            {cotizacionCreada && (
                <div className="cm-exito" role="status">
                    <span>
                        <FaCheckCircle aria-hidden="true" />
                        Cotización {cotizacionCreada.ref_mensaje} creada con éxito
                    </span>
                    <button
                        type="button"
                        className="cm-btn cm-btn-secundario"
                        onClick={() => copiarMensaje(cotizacionCreada)}
                    >
                        <FaCopy aria-hidden="true" /> Copiar mensaje
                    </button>
                </div>
            )}

            <section className="cm-card">
                <header className="cm-card-header">
                    <div>
                        <h2 className="cm-card-titulo">Datos del Cliente</h2>
                        <p className="cm-card-subtitulo">
                            Busca un cliente registrado o completa los datos manualmente.
                        </p>
                    </div>
                    {cliente && (
                        <span className="cm-badge-registrado">
                            <FaLock aria-hidden="true" /> Datos del cliente registrado
                        </span>
                    )}
                </header>

                <ClienteSearchInput
                    selected={cliente}
                    onSelect={handleSeleccionarCliente}
                    onClear={handleQuitarCliente}
                />

                <div className="cm-grid-cliente">
                    <div className="cm-campo">
                        <label htmlFor="cm-nombre">Nombre y apellido</label>
                        <input
                            id="cm-nombre"
                            type="text"
                            name="nombre_carrito"
                            value={formData.nombre_carrito}
                            onChange={handleChangeForm}
                            readOnly={Boolean(cliente)}
                            className={cliente ? 'cm-input-bloqueado' : ''}
                            required
                        />
                    </div>

                    <div className="cm-campo">
                        <label htmlFor="cm-cedula">Cédula / RIF</label>
                        <input
                            id="cm-cedula"
                            type="text"
                            name="cedula_carrito"
                            value={formData.cedula_carrito}
                            onChange={handleChangeForm}
                            readOnly={cedulaBloqueada}
                            className={cedulaBloqueada ? 'cm-input-bloqueado' : ''}
                            required
                        />
                        {cliente && !cliente.cedula && (
                            <small className="cm-campo-hint">
                                El perfil no tiene cédula; complétala para guardar.
                            </small>
                        )}
                    </div>

                    <div className="cm-campo">
                        <label htmlFor="cm-telefono">Teléfono</label>
                        <input
                            id="cm-telefono"
                            type="tel"
                            name="telefono_carrito"
                            value={formData.telefono_carrito}
                            onChange={handleChangeForm}
                            readOnly={telefonoBloqueado}
                            className={telefonoBloqueado ? 'cm-input-bloqueado' : ''}
                            required
                        />
                        {cliente && !cliente.telefono && (
                            <small className="cm-campo-hint">
                                El perfil no tiene teléfono; complétalo para guardar.
                            </small>
                        )}
                    </div>
                </div>
            </section>

            <div className="cm-columnas">
                <section className="cm-card cm-card-productos">
                    <header className="cm-card-header">
                        <div>
                            <h2 className="cm-card-titulo">Productos</h2>
                            <p className="cm-card-subtitulo">
                                Elige producto, variante, cantidad y tipo de precio.
                            </p>
                        </div>
                        <span className="cm-contador">
                            {items.length} {items.length === 1 ? 'producto' : 'productos'}
                        </span>
                    </header>

                    <div className="cm-tabla-scroll">
                        <table className="cm-tabla">
                            <thead>
                                <tr>
                                    <th scope="col">Producto</th>
                                    <th scope="col">Variante</th>
                                    <th scope="col">Cant.</th>
                                    <th scope="col">Precio</th>
                                    <th scope="col">Subtotal</th>
                                    <th scope="col">
                                        <span className="cm-sr-only">Acciones</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item, index) => {
                                    const producto = obtenerProducto(item);
                                    const variantes = variantesDisponibles(producto);
                                    const opcionesPrecio = producto?.opciones_precio || [];
                                    const precio = obtenerPrecio(item);
                                    const subtotal = precio * (Number(item.cantidad) || 0);

                                    return (
                                        <tr key={item.key}>
                                            <td data-label="Producto">
                                                <select
                                                    value={item.producto_id}
                                                    onChange={(event) => handleProductoChange(index, event.target.value)}
                                                    aria-label={`Producto de la fila ${index + 1}`}
                                                    required
                                                >
                                                    <option value="">
                                                        {cargandoProductos
                                                            ? 'Cargando productos…'
                                                            : 'Selecciona un producto'}
                                                    </option>
                                                    {productos.map((p) => (
                                                        <option key={p.id} value={p.id}>
                                                            {p.codigo_producto || 'S/C'} — {p.nombre_producto}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>

                                            <td data-label="Variante">
                                                {variantes.length > 0 ? (
                                                    <select
                                                        value={item.variante_elegida}
                                                        onChange={(event) => handleItemChange(index, 'variante_elegida', event.target.value)}
                                                        aria-label={`Variante de la fila ${index + 1}`}
                                                        required
                                                    >
                                                        <option value="">Selecciona…</option>
                                                        {variantes.map((variante) => (
                                                            <option key={variante.id} value={variante.nombre_variante}>
                                                                {variante.nombre_variante}
                                                            </option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <span className="cm-sin-variante">
                                                        {producto ? 'Sin variantes' : '—'}
                                                    </span>
                                                )}
                                            </td>

                                            <td data-label="Cantidad">
                                                <input
                                                    type="number"
                                                    min="1"
                                                    step="1"
                                                    className="cm-cantidad"
                                                    value={item.cantidad}
                                                    onChange={(event) => handleItemChange(index, 'cantidad', event.target.value)}
                                                    aria-label={`Cantidad de la fila ${index + 1}`}
                                                    required
                                                />
                                            </td>

                                            <td data-label="Precio">
                                                {producto ? (
                                                    <select
                                                        value={item.tipo_precio_elegido}
                                                        onChange={(event) => handleItemChange(index, 'tipo_precio_elegido', event.target.value)}
                                                        aria-label={`Precio de la fila ${index + 1}`}
                                                    >
                                                        {opcionesPrecio.length > 0 ? (
                                                            opcionesPrecio.map((opcion) => (
                                                                <option key={opcion.tipo} value={opcion.tipo}>
                                                                    {opcion.label} — ${Number(opcion.precio).toFixed(2)}
                                                                </option>
                                                            ))
                                                        ) : (
                                                            <option value="normal">
                                                                Normal — ${Number(producto.precio_actual).toFixed(2)}
                                                            </option>
                                                        )}
                                                    </select>
                                                ) : (
                                                    <span className="cm-sin-variante">—</span>
                                                )}
                                            </td>

                                            <td data-label="Subtotal" className="cm-subtotal">
                                                ${subtotal.toFixed(2)}
                                            </td>

                                            <td className="cm-acciones-td">
                                                <button
                                                    type="button"
                                                    className="cm-btn-eliminar"
                                                    onClick={() => eliminarItem(index)}
                                                    disabled={items.length === 1}
                                                    title={
                                                        items.length === 1
                                                            ? 'La cotización necesita al menos un producto'
                                                            : 'Eliminar producto'
                                                    }
                                                    aria-label="Eliminar producto"
                                                >
                                                    <FaTrash size={15} aria-hidden="true" />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {!cargandoProductos && productos.length === 0 && (
                        <p className="cm-vacio">
                            No hay productos publicados disponibles.
                        </p>
                    )}

                    <button
                        type="button"
                        className="cm-btn-agregar"
                        onClick={agregarItem}
                    >
                        <FaPlus aria-hidden="true" /> Agregar producto
                    </button>
                </section>

                <aside className="cm-card cm-resumen">
                    <header className="cm-card-header">
                        <div>
                            <h2 className="cm-card-titulo">Resumen</h2>
                            <p className="cm-card-subtitulo">
                                Revisa los totales y define pago y envío.
                            </p>
                        </div>
                    </header>

                    <div className="cm-resumen-linea">
                        <span>Productos</span>
                        <strong>{items.length}</strong>
                    </div>

                    <div className="cm-resumen-linea">
                        <span>Unidades</span>
                        <strong>{totalUnidades}</strong>
                    </div>

                    <div className="cm-resumen-linea">
                        <span>Tasa BCV</span>
                        <strong>{tasaDisponible ? `Bs. ${vesRate}` : 'No disponible'}</strong>
                    </div>

                    <div className="cm-resumen-total" aria-live="polite">
                        <span>Total estimado</span>
                        <strong>${totalUsd.toFixed(2)}</strong>
                        {totalBs && <small>Bs. {totalBs}</small>}
                    </div>

                    <div className="cm-campo">
                        <label htmlFor="cm-metodo-pago">Método de pago</label>
                        <select
                            id="cm-metodo-pago"
                            name="metodo_pago"
                            value={formData.metodo_pago}
                            onChange={handleChangeForm}
                        >
                            <option value="efectivo">Efectivo</option>
                            <option value="pago_movil">Pago Móvil</option>
                            <option value="punto_venta">Punto de Venta</option>
                            <option value="paypal">PayPal</option>
                            <option value="binance">Binance</option>
                        </select>
                    </div>

                    <div className="cm-campo">
                        <label htmlFor="cm-metodo-envio">Método de envío</label>
                        <select
                            id="cm-metodo-envio"
                            name="metodo_envio"
                            value={formData.metodo_envio}
                            onChange={handleChangeForm}
                        >
                            <option value="delivery">Delivery</option>
                            <option value="retiro">Retiro personal</option>
                            <option value="coordinar">Coordinar con la tienda</option>
                        </select>
                    </div>

                    <div className="cm-resumen-acciones">
                        <button
                            type="button"
                            className="cm-btn cm-btn-secundario"
                            onClick={(event) => handleCrearCotizacion(event, false)}
                            disabled={creando || !tasaDisponible}
                        >
                            <FaCopy aria-hidden="true" /> Guardar y copiar
                        </button>

                        <button
                            type="submit"
                            className="cm-btn cm-btn-primario"
                            disabled={creando || cargandoProductos || !tasaDisponible}
                        >
                            <FaWhatsapp aria-hidden="true" />
                            {creando ? 'Procesando…' : 'Guardar y enviar'}
                        </button>
                    </div>

                    <p className="cm-nota">
                        <FaLock aria-hidden="true" /> Los totales se recalculan en
                        el servidor al guardar.
                    </p>
                </aside>
            </div>
        </form>
    );
};

export default CotizacionManualForm;
