// pages/auth/RegisterPage.jsx
// Registro de cuentas de CLIENTE

import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
    FaUser,
    FaEnvelope,
    FaIdCard,
    FaPhone,
    FaLock,
    FaUserPlus,
    FaExclamationTriangle,
    FaBirthdayCake,
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/admin/login.css';
import '../../styles/auth/auth.css';

const initialForm = {
    nombre: '',
    apellido: '',
    username: '',
    email: '',
    cedula: '',
    telefono: '',
    fecha_nacimiento: '',
    password: '',
    password2: '',
};

const hoyISO = (() => {
    const hoy = new Date();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return `${hoy.getFullYear()}-${mes}-${dia}`;
})();

const RegisterPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const redirectTo = searchParams.get('redirect') || '/mi-cuenta';

    const { register, isAuthenticated } = useAuth();

    const [formData, setFormData] = useState(initialForm);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});

    // Si ya hay sesión de cliente, no tiene sentido mostrar el registro
    useEffect(() => {
        if (isAuthenticated) {
            navigate(redirectTo, { replace: true });
        }
    }, [isAuthenticated, navigate, redirectTo]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setError('');
        setFieldErrors(prev => ({ ...prev, [name]: undefined }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.nombre.trim() || !formData.apellido.trim()) {
            setError('Indica tu nombre y apellido');
            return;
        }
        if (!formData.cedula.trim()) {
            setError('La cédula es requerida');
            return;
        }
        if (!formData.telefono.trim()) {
            setError('El teléfono es requerido');
            return;
        }
        if (formData.password.length < 8) {
            setError('La contraseña debe tener al menos 8 caracteres');
            return;
        }
        if (formData.password !== formData.password2) {
            setError('Las contraseñas no coinciden');
            return;
        }

        setLoading(true);
        setError('');
        setFieldErrors({});

        try {
            await register({
                nombre: formData.nombre.trim(),
                apellido: formData.apellido.trim(),
                username: formData.username.trim(),
                email: formData.email.trim(),
                cedula: formData.cedula.trim(),
                telefono: formData.telefono.trim(),
                fecha_nacimiento: formData.fecha_nacimiento || null,
                password: formData.password,
            });

            navigate(redirectTo, { replace: true });
        } catch (err) {
            setFieldErrors(err.fieldErrors || {});
            setError(
                err.fieldErrors?.non_field_errors ||
                err.message ||
                'No se pudo crear la cuenta'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="login-section">
            <div className="login-container auth-container-wide">
                <div className="login-header">
                    <div className="login-icon">
                        <FaUserPlus />
                    </div>
                    <h1>Crear cuenta</h1>
                    <p>Guarda tus datos y consulta tus cotizaciones</p>
                </div>

                {error && (
                    <div className="login-error">
                        <FaExclamationTriangle />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="login-form auth-form">
                    <div className="auth-grid">
                        <div className="form-group">
                            <label htmlFor="nombre">
                                <FaUser className="input-icon" />
                                Nombre
                            </label>
                            <input
                                type="text"
                                id="nombre"
                                name="nombre"
                                value={formData.nombre}
                                onChange={handleChange}
                                placeholder="Ej. Juan"
                                autoComplete="given-name"
                                disabled={loading}
                                required
                            />
                            {fieldErrors.nombre && (
                                <small className="auth-field-error">{fieldErrors.nombre}</small>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="apellido">
                                <FaUser className="input-icon" />
                                Apellido
                            </label>
                            <input
                                type="text"
                                id="apellido"
                                name="apellido"
                                value={formData.apellido}
                                onChange={handleChange}
                                placeholder="Ej. Pérez"
                                autoComplete="family-name"
                                disabled={loading}
                                required
                            />
                            {fieldErrors.apellido && (
                                <small className="auth-field-error">{fieldErrors.apellido}</small>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="registro-username">
                                <FaUser className="input-icon" />
                                Usuario
                            </label>
                            <input
                                type="text"
                                id="registro-username"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                placeholder="Ej. juanperez"
                                autoComplete="username"
                                disabled={loading}
                                required
                            />
                            {fieldErrors.username && (
                                <small className="auth-field-error">{fieldErrors.username}</small>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">
                                <FaEnvelope className="input-icon" />
                                Correo electrónico
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Ej. juan@correo.com"
                                autoComplete="email"
                                disabled={loading}
                                required
                            />
                            {fieldErrors.email && (
                                <small className="auth-field-error">{fieldErrors.email}</small>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="cedula">
                                <FaIdCard className="input-icon" />
                                Cédula / RIF
                            </label>
                            <input
                                type="text"
                                id="cedula"
                                name="cedula"
                                value={formData.cedula}
                                onChange={handleChange}
                                placeholder="V-12345678"
                                disabled={loading}
                                required
                            />
                            {fieldErrors.cedula && (
                                <small className="auth-field-error">{fieldErrors.cedula}</small>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="telefono">
                                <FaPhone className="input-icon" />
                                Teléfono celular
                            </label>
                            <input
                                type="tel"
                                id="telefono"
                                name="telefono"
                                value={formData.telefono}
                                onChange={handleChange}
                                placeholder="0414-1234567"
                                autoComplete="tel"
                                disabled={loading}
                                required
                            />
                            {fieldErrors.telefono && (
                                <small className="auth-field-error">{fieldErrors.telefono}</small>
                            )}
                        </div>

                        <div className="form-group auth-full">
                            <label htmlFor="fecha_nacimiento">
                                <FaBirthdayCake className="input-icon" />
                                Fecha de nacimiento (opcional)
                            </label>
                            <input
                                type="date"
                                id="fecha_nacimiento"
                                name="fecha_nacimiento"
                                value={formData.fecha_nacimiento}
                                onChange={handleChange}
                                max={hoyISO}
                                min="1900-01-01"
                                disabled={loading}
                            />
                            <small className="auth-help">
                                La usamos para aplicarte un descuento el día de tu cumpleaños.
                            </small>
                            {fieldErrors.fecha_nacimiento && (
                                <small className="auth-field-error">{fieldErrors.fecha_nacimiento}</small>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">
                                <FaLock className="input-icon" />
                                Contraseña
                            </label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Mínimo 8 caracteres"
                                autoComplete="new-password"
                                disabled={loading}
                                required
                            />
                            {fieldErrors.password && (
                                <small className="auth-field-error">{fieldErrors.password}</small>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="password2">
                                <FaLock className="input-icon" />
                                Repetir contraseña
                            </label>
                            <input
                                type="password"
                                id="password2"
                                name="password2"
                                value={formData.password2}
                                onChange={handleChange}
                                placeholder="Repite tu contraseña"
                                autoComplete="new-password"
                                disabled={loading}
                                required
                            />
                        </div>
                    </div>

                    <small className="auth-help">
                        Usaremos tu nombre, cédula y teléfono para completar tus cotizaciones.
                    </small>

                    <button
                        type="submit"
                        className="btn-login"
                        disabled={loading}
                    >
                        <FaUserPlus />
                        {loading ? 'Creando cuenta...' : 'Crear cuenta'}
                    </button>
                </form>

                <div className="auth-links">
                    <Link
                        className="auth-link"
                        to={`/login?redirect=${encodeURIComponent(redirectTo)}`}
                    >
                        ¿Ya tienes cuenta? Inicia sesión
                    </Link>
                    <Link className="auth-link" to="/tienda/todos-los-productos/">
                        Volver a la tienda
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default RegisterPage;
