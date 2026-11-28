// pages/auth/RegisterPage.jsx
// Registro de cuentas de CLIENTE

import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
    FaUser,
    FaEnvelope,
    FaIdCard,
    FaPhone,
    FaLock,
    FaUserPlus,
    FaExclamationTriangle,
    FaBirthdayCake,
    FaShieldAlt,
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authServices.js';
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
    pregunta_seguridad_1: '',
    respuesta_seguridad_1: '',
    pregunta_seguridad_2: '',
    respuesta_seguridad_2: '',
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

    const [preguntasSeguridad, setPreguntasSeguridad] = useState([]);
    const [loadingPreguntas, setLoadingPreguntas] = useState(true);
    const [preguntasError, setPreguntasError] = useState('');

    // Si ya hay sesión de cliente, no tiene sentido mostrar el registro
    useEffect(() => {
        if (isAuthenticated) {
            navigate(redirectTo, { replace: true });
        }
    }, [isAuthenticated, navigate, redirectTo]);

    // Catálogo de preguntas: la fuente de verdad vive en el backend.
    useEffect(() => {
        let activo = true;

        authService.getSecurityQuestions()
            .then((preguntas) => {
                if (activo) setPreguntasSeguridad(preguntas);
            })
            .catch((err) => {
                if (!activo) return;
                setPreguntasError(err.message);
                toast.error(err.message);
            })
            .finally(() => {
                if (activo) setLoadingPreguntas(false);
            });

        return () => {
            activo = false;
        };
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const next = { ...prev, [name]: value };
            // Si cambia la pregunta 1 y coincide con la 2, se limpia la 2.
            if (
                name === 'pregunta_seguridad_1' &&
                next.pregunta_seguridad_2 === value
            ) {
                next.pregunta_seguridad_2 = '';
            }
            return next;
        });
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
        if (!formData.pregunta_seguridad_1 || !formData.pregunta_seguridad_2) {
            setError('Elige tus dos preguntas de seguridad');
            return;
        }
        if (formData.pregunta_seguridad_1 === formData.pregunta_seguridad_2) {
            setError('Las dos preguntas de seguridad deben ser distintas');
            return;
        }
        if (
            formData.respuesta_seguridad_1.trim().length < 2 ||
            formData.respuesta_seguridad_2.trim().length < 2
        ) {
            setError('Cada respuesta de seguridad debe tener al menos 2 caracteres');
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
                pregunta_seguridad_1: formData.pregunta_seguridad_1,
                respuesta_seguridad_1: formData.respuesta_seguridad_1.trim(),
                pregunta_seguridad_2: formData.pregunta_seguridad_2,
                respuesta_seguridad_2: formData.respuesta_seguridad_2.trim(),
            });

            toast.success('Cuenta creada exitosamente. ¡Bienvenido!');
            navigate(redirectTo, { replace: true });
        } catch (err) {
            setFieldErrors(err.fieldErrors || {});
            const mensaje =
                err.fieldErrors?.non_field_errors ||
                err.message ||
                'No se pudo crear la cuenta';
            setError(mensaje);
            toast.error(mensaje);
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

                        <div className="form-group auth-full">
                            <span className="auth-section-title">
                                <FaShieldAlt className="input-icon" />
                                Preguntas de seguridad
                            </span>
                            <small className="auth-help">
                                Las usarás para recuperar tu cuenta si olvidas la contraseña.
                                Elige dos preguntas distintas.
                            </small>
                            {preguntasError && (
                                <small className="auth-field-error">{preguntasError}</small>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="pregunta_seguridad_1">
                                <FaShieldAlt className="input-icon" />
                                Pregunta 1
                            </label>
                            <select
                                id="pregunta_seguridad_1"
                                name="pregunta_seguridad_1"
                                value={formData.pregunta_seguridad_1}
                                onChange={handleChange}
                                disabled={loading || loadingPreguntas}
                                required
                            >
                                <option value="">
                                    {loadingPreguntas
                                        ? 'Cargando preguntas...'
                                        : 'Selecciona una pregunta'}
                                </option>
                                {preguntasSeguridad.map((pregunta) => (
                                    <option key={pregunta.value} value={pregunta.value}>
                                        {pregunta.label}
                                    </option>
                                ))}
                            </select>
                            {fieldErrors.pregunta_seguridad_1 && (
                                <small className="auth-field-error">
                                    {fieldErrors.pregunta_seguridad_1}
                                </small>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="respuesta_seguridad_1">
                                <FaLock className="input-icon" />
                                Respuesta 1
                            </label>
                            <input
                                type="text"
                                id="respuesta_seguridad_1"
                                name="respuesta_seguridad_1"
                                value={formData.respuesta_seguridad_1}
                                onChange={handleChange}
                                placeholder="Tu respuesta"
                                autoComplete="off"
                                disabled={loading}
                                required
                            />
                            {fieldErrors.respuesta_seguridad_1 && (
                                <small className="auth-field-error">
                                    {fieldErrors.respuesta_seguridad_1}
                                </small>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="pregunta_seguridad_2">
                                <FaShieldAlt className="input-icon" />
                                Pregunta 2
                            </label>
                            <select
                                id="pregunta_seguridad_2"
                                name="pregunta_seguridad_2"
                                value={formData.pregunta_seguridad_2}
                                onChange={handleChange}
                                disabled={loading || loadingPreguntas}
                                required
                            >
                                <option value="">
                                    {loadingPreguntas
                                        ? 'Cargando preguntas...'
                                        : 'Selecciona una pregunta'}
                                </option>
                                {preguntasSeguridad
                                    .filter(
                                        (pregunta) =>
                                            pregunta.value !==
                                            formData.pregunta_seguridad_1
                                    )
                                    .map((pregunta) => (
                                        <option
                                            key={pregunta.value}
                                            value={pregunta.value}
                                        >
                                            {pregunta.label}
                                        </option>
                                    ))}
                            </select>
                            {fieldErrors.pregunta_seguridad_2 && (
                                <small className="auth-field-error">
                                    {fieldErrors.pregunta_seguridad_2}
                                </small>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="respuesta_seguridad_2">
                                <FaLock className="input-icon" />
                                Respuesta 2
                            </label>
                            <input
                                type="text"
                                id="respuesta_seguridad_2"
                                name="respuesta_seguridad_2"
                                value={formData.respuesta_seguridad_2}
                                onChange={handleChange}
                                placeholder="Tu respuesta"
                                autoComplete="off"
                                disabled={loading}
                                required
                            />
                            {fieldErrors.respuesta_seguridad_2 && (
                                <small className="auth-field-error">
                                    {fieldErrors.respuesta_seguridad_2}
                                </small>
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
                        disabled={
                            loading ||
                            loadingPreguntas ||
                            preguntasSeguridad.length === 0
                        }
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
