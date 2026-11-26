import React, { useEffect, useRef, useState } from 'react';
import { FaSearch, FaSpinner, FaUserCheck, FaUserEdit } from 'react-icons/fa';
import useDebounce from '../../hooks/useDebounce';
import { adminApi } from '../../services/adminApi';

const MIN_CARACTERES = 2;
const DELAY_BUSQUEDA = 350;

/**
 * Buscador de clientes registrados con autocompletado.
 *
 * Consulta /api/admin/clientes/ con debounce y muestra una lista desplegable.
 * Al seleccionar un cliente se llama a `onSelect` para que el formulario
 * rellene y bloquee nombre, cédula y teléfono.
 */
const ClienteSearchInput = ({ selected, onSelect, onClear }) => {
    const [query, setQuery] = useState('');
    const [resultados, setResultados] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(null);
    const [abierto, setAbierto] = useState(false);
    const [resaltado, setResaltado] = useState(-1);

    const contenedorRef = useRef(null);
    const debouncedQuery = useDebounce(query, DELAY_BUSQUEDA);
    const termino = debouncedQuery.trim();
    const buscarActivo = termino.length >= MIN_CARACTERES;

    // Cerrar la lista al hacer click fuera del buscador.
    useEffect(() => {
        const handleClickFuera = (event) => {
            if (contenedorRef.current && !contenedorRef.current.contains(event.target)) {
                setAbierto(false);
            }
        };

        document.addEventListener('mousedown', handleClickFuera);
        return () => document.removeEventListener('mousedown', handleClickFuera);
    }, []);

    // Consulta con debounce. Se cancela la respuesta si el término cambia.
    useEffect(() => {
        if (selected || !buscarActivo) {
            return undefined;
        }

        let cancelado = false;

        adminApi.buscarClientes(termino)
            .then((clientes) => {
                if (cancelado) return;
                setResultados(clientes);
                setResaltado(clientes.length > 0 ? 0 : -1);
                setAbierto(true);
            })
            .catch((err) => {
                if (cancelado) return;
                setResultados([]);
                setResaltado(-1);
                setError(err.message || 'No se pudo buscar clientes');
                setAbierto(true);
            })
            .finally(() => {
                if (!cancelado) setCargando(false);
            });

        return () => {
            cancelado = true;
        };
    }, [buscarActivo, termino, selected]);

    const seleccionarCliente = (cliente) => {
        onSelect(cliente);
        setQuery('');
        setResultados([]);
        setResaltado(-1);
        setAbierto(false);
        setError(null);
        setCargando(false);
    };

    const handleKeyDown = (event) => {
        if (event.key === 'Escape') {
            setAbierto(false);
            return;
        }

        if (!buscarActivo) return;

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setAbierto(true);
            setResaltado((prev) => (
                resultados.length > 0 ? (prev + 1) % resultados.length : -1
            ));
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setAbierto(true);
            setResaltado((prev) => (
                resultados.length > 0
                    ? (prev - 1 + resultados.length) % resultados.length
                    : -1
            ));
        } else if (event.key === 'Enter') {
            // Enter nunca debe enviar el formulario de cotización mientras se
            // está usando el buscador.
            event.preventDefault();
            if (abierto && resaltado >= 0) {
                const cliente = resultados[resaltado];
                if (cliente) seleccionarCliente(cliente);
            }
        }
    };

    if (selected) {
        return (
            <div className="cm-cliente-seleccionado">
                <span className="cm-cliente-seleccionado-icon" aria-hidden="true">
                    <FaUserCheck />
                </span>

                <div className="cm-cliente-seleccionado-info">
                    <span className="cm-badge-registrado">Cliente registrado</span>
                    <strong>{selected.nombre_completo}</strong>
                    <span className="cm-cliente-meta">
                        <span>{selected.cedula || 'Sin cédula'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{selected.telefono || 'Sin teléfono'}</span>
                    </span>
                </div>

                <button
                    type="button"
                    className="cm-btn-cambiar"
                    onClick={onClear}
                >
                    <FaUserEdit aria-hidden="true" /> Cambiar
                </button>
            </div>
        );
    }

    return (
        <div className="cm-buscador" ref={contenedorRef}>
            <label className="cm-label" htmlFor="cm-cliente-search">
                Buscar cliente registrado
            </label>

            <div className="cm-buscador-campo">
                <div className="cm-buscador-input-wrap">
                    <FaSearch className="cm-buscador-icon" aria-hidden="true" />
                    <input
                        id="cm-cliente-search"
                        className="cm-buscador-input"
                        type="text"
                        role="combobox"
                        aria-expanded={abierto}
                        aria-controls="cm-cliente-resultados"
                        aria-autocomplete="list"
                        autoComplete="off"
                        placeholder="Nombre, cédula o teléfono…"
                        value={query}
                        onChange={(event) => {
                            const nuevoValor = event.target.value;
                            setQuery(nuevoValor);
                            setResaltado(-1);
                            setAbierto(true);
                            setError(null);
                            // El spinner arranca al escribir; el efecto hace
                            // la petición cuando pasa el debounce.
                            setCargando(nuevoValor.trim().length >= MIN_CARACTERES);
                        }}
                        onFocus={() => {
                            if (buscarActivo) setAbierto(true);
                        }}
                        onKeyDown={handleKeyDown}
                    />
                    {cargando && (
                        <FaSpinner className="cm-spinner fa-spin" aria-label="Buscando" />
                    )}
                </div>

                {abierto && buscarActivo && (
                    <div
                        className="cm-dropdown"
                        id="cm-cliente-resultados"
                        role="listbox"
                        aria-label="Clientes encontrados"
                    >
                        {error && (
                            <p className="cm-dropdown-msg cm-dropdown-error">{error}</p>
                        )}

                        {!error && cargando && (
                            <p className="cm-dropdown-msg">Buscando clientes…</p>
                        )}

                        {!error && !cargando && resultados.length === 0 && (
                            <p className="cm-dropdown-msg">
                                No se encontraron clientes con ese dato.
                            </p>
                        )}

                        {!error && resultados.map((cliente, index) => (
                            <button
                                key={cliente.id}
                                type="button"
                                role="option"
                                aria-selected={index === resaltado}
                                className={`cm-dropdown-item ${index === resaltado ? 'is-active' : ''}`}
                                onMouseEnter={() => setResaltado(index)}
                                onClick={() => seleccionarCliente(cliente)}
                            >
                                <span className="cm-dropdown-nombre">
                                    {cliente.nombre_completo}
                                </span>
                                <span className="cm-dropdown-meta">
                                    {cliente.cedula || 'Sin cédula'} · {cliente.telefono || 'Sin teléfono'}
                                </span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <p className="cm-ayuda">
                Escribe al menos {MIN_CARACTERES} caracteres. Si el cliente no
                está registrado, completa sus datos manualmente.
            </p>
        </div>
    );
};

export default ClienteSearchInput;
