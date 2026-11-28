// pages/auth/ForgotPasswordPage.jsx
// Recuperación de contraseña con preguntas de seguridad (2 pasos)

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
    FaUser,
    FaLock,
    FaQuestionCircle,
    FaArrowLeft,
    FaArrowRight,
    FaExclamationTriangle,
    FaKey,
    FaShieldAlt,
} from 'react-icons/fa';
import { authService } from '../../services/authServices.js';
import '../../styles/admin/login.css';
import '../../styles/auth/auth.css';

const ForgotPasswordPage = () => {
    const navigate = useNavigate();

    const [paso, setPaso] = useState(1);
    const [identificador, setIdentificador] = useState('');
    const [preguntas, setPreguntas] = useState([]);
    const [respuestas, setRespuestas] = useState({
        respuesta_seguridad_1: '',
        respuesta_seguridad_2: '',
    });
    const [password, setPassword] = useState('');
    const [password2, setPassword2] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});

    const handleIdentificador = (e) => {
        setIdentificador(e.target.value);
        setError('');
    };

    const handleRespuesta = (e) => {
        const { name, value } = e.target;
        setRespuestas(prev => ({ ...prev, [name]: value }));
        setError('');
        setFieldErrors(prev => ({ ...prev, [name]: undefined }));
    };

    const handlePaso1 = async (e) => {
        e.preventDefault();

        const valor = identificador.trim();
        if (!valor) {
            setError('Indica tu usuario, correo o teléfono');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const preguntasUsuario =
                await authService.solicitarPreguntasRecuperacion(valor);

            if (!preguntasUsuario.length) {
                throw new Error(
                    'Esta cuenta no tiene preguntas de seguridad configuradas.'
                );
            }

            setIdentificador(valor);
            setPreguntas(preguntasUsuario);
            setRespuestas({
                respuesta_seguridad_1: '',
                respuesta_seguridad_2: '',
            });
            setPaso(2);
            toast.success('Cuenta encontrada. Responde tus preguntas.');
        } catch (err) {
            setError(err.message);
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handlePaso2 = async (e) => {
        e.preventDefault();

        if (
            !respuestas.respuesta_seguridad_1.trim() ||
            !respuestas.respuesta_seguridad_2.trim()
        ) {
            setError('Responde las dos preguntas de seguridad');
            return;
        }
        if (password.length < 8) {
            setError('La nueva contraseña debe tener al menos 8 caracteres');
            return;
        }
        if (password !== password2) {
            setError('Las contraseñas no coinciden');
            return;
        }

        setLoading(true);
        setError('');
        setFieldErrors({});

        try {
            const data = await authService.verificarRespuestasRecuperacion({
                identificador,
                respuesta_seguridad_1: respuestas.respuesta_seguridad_1.trim(),
                respuesta_seguridad_2: respuestas.respuesta_seguridad_2.trim(),
                password,
            });

            toast.success(
                data.message || 'Contraseña actualizada correctamente.'
            );
            navigate('/login', { replace: true });
        } catch (err) {
            setFieldErrors(err.fieldErrors || {});
            setError(err.message);
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    const volverAlPaso1 = () => {
        setPaso(1);
        setPreguntas([]);
        setRespuestas({
            respuesta_seguridad_1: '',
            respuesta_seguridad_2: '',
        });
        setPassword('');
        setPassword2('');
        setFieldErrors({});
        setError('');
    };

    return (
        <section className="login-section">
            <div className="login-container auth-container-wide">
                <div className="login-header">
                    <div className="login-icon">
                        <FaKey />
                    </div>
                    <h1>Recuperar cuenta</h1>
                    <p>
                        Responde tus preguntas de seguridad para establecer
                        una nueva contraseña
                    </p>
                </div>

                <div className="auth-steps">
                    <span
                        className={`auth-step ${paso === 1 ? 'active' : 'done'}`}
                    >
                        1. Identifícate
                    </span>
                    <span
                        className={`auth-step ${paso === 2 ? 'active' : ''}`}
                    >
                        2. Responde y cambia
                    </span>
                </div>

                {error && (
                    <div className="login-error" role="alert">
                        <FaExclamationTriangle />
                        <span>{error}</span>
                    </div>
                )}

                {paso === 1 ? (
                    <form onSubmit={handlePaso1} className="login-form auth-form">
                        <div className="form-group">
                            <label htmlFor="identificador">
                                <FaUser className="input-icon" />
                                Usuario, correo o teléfono
                            </label>
                            <input
                                type="text"
                                id="identificador"
                                name="identificador"
                                value={identificador}
                                onChange={handleIdentificador}
                                placeholder="Ej. juanperez, juan@correo.com o 0414-1234567"
                                autoComplete="username"
                                autoFocus
                                disabled={loading}
                                required
                            />
                            <small className="auth-help">
                                Usaremos este dato solo para localizar tu cuenta.
                            </small>
                        </div>

                        <button
                            type="submit"
                            className="btn-login"
                            disabled={loading}
                        >
                            <FaArrowRight />
                            {loading ? 'Buscando cuenta...' : 'Continuar'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handlePaso2} className="login-form auth-form">
                        <div className="form-group auth-full">
                            <span className="auth-section-title">
                                <FaShieldAlt className="input-icon" />
                                Preguntas de seguridad de{' '}
                                <strong className="auth-identificador">
                                    {identificador}
                                </strong>
                            </span>
                            <small className="auth-help">
                                Las respuestas no distinguen mayúsculas ni tildes.
                            </small>
                        </div>

                        <div className="auth-question">
                            <span className="auth-question-label">
                                <FaQuestionCircle />
                                {preguntas[0]?.texto}
                            </span>
                            <input
                                type="text"
                                id="respuesta_seguridad_1"
                                name="respuesta_seguridad_1"
                                value={respuestas.respuesta_seguridad_1}
                                onChange={handleRespuesta}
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

                        <div className="auth-question">
                            <span className="auth-question-label">
                                <FaQuestionCircle />
                                {preguntas[1]?.texto}
                            </span>
                            <input
                                type="text"
                                id="respuesta_seguridad_2"
                                name="respuesta_seguridad_2"
                                value={respuestas.respuesta_seguridad_2}
                                onChange={handleRespuesta}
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

                        <div className="form-group auth-full">
                            <span className="auth-section-title">
                                <FaLock className="input-icon" />
                                Nueva contraseña
                            </span>
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">
                                <FaLock className="input-icon" />
                                Nueva contraseña
                            </label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setError('');
                                    setFieldErrors(prev => ({
                                        ...prev,
                                        password: undefined,
                                    }));
                                }}
                                placeholder="Mínimo 8 caracteres"
                                autoComplete="new-password"
                                minLength={8}
                                disabled={loading}
                                required
                            />
                            {fieldErrors.password && (
                                <small className="auth-field-error">
                                    {fieldErrors.password}
                                </small>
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
                                value={password2}
                                onChange={(e) => {
                                    setPassword2(e.target.value);
                                    setError('');
                                }}
                                placeholder="Repite tu nueva contraseña"
                                autoComplete="new-password"
                                minLength={8}
                                disabled={loading}
                                required
                            />
                        </div>

                        <div className="auth-actions">
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={volverAlPaso1}
                                disabled={loading}
                            >
                                <FaArrowLeft />
                                Volver
                            </button>
                            <button
                                type="submit"
                                className="btn-login"
                                disabled={loading}
                            >
                                <FaKey />
                                {loading ? 'Actualizando...' : 'Recuperar Cuenta'}
                            </button>
                        </div>
                    </form>
                )}

                <div className="auth-links">
                    <Link className="auth-link" to="/login">
                        ← Volver a iniciar sesión
                    </Link>
                    <Link className="auth-link" to="/registro">
                        ¿No tienes cuenta? Regístrate
                    </Link>
                </div>

                <div className="login-footer">
                    <small>© {new Date().getFullYear()} - Probiker</small>
                </div>
            </div>
        </section>
    );
};

export default ForgotPasswordPage;
