// pages/admin/LoginPage.jsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaLock, FaSignInAlt, FaExclamationTriangle } from 'react-icons/fa';
import { authService } from '../../../../endpoint/authServices'; 
import './login.css';

const LoginPage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Si ya está autenticado, redirigir al dashboard
    React.useEffect(() => {
        if (authService.isAuthenticated()) {
            navigate('/admin', { replace: true });
        }
    }, [navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.username || !formData.password) {
            setError('Todos los campos son requeridos');
            return;
        }

        setLoading(true);
        setError('');

        try {
            await authService.login(formData.username, formData.password);
            navigate('/admin/panel-admin-main/', { replace: true });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="login-section">
            <div className="login-container">
                <div className="login-header">
                    <div className="login-icon">
                        <FaUser />
                    </div>
                    <h1>Panel Administrativo</h1>
                    <p>Acceso exclusivo para administradores</p>
                </div>

                {error && (
                    <div className="login-error">
                        <FaExclamationTriangle />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="login-form">
                    <div className="form-group">
                        <label htmlFor="username">
                            <FaUser className="input-icon" />
                            Usuario
                        </label>
                        <input
                            type="text"
                            id="username"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            placeholder="Ingresa tu usuario"
                            autoComplete="username"
                            disabled={loading}
                            autoFocus
                        />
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
                            placeholder="Ingresa tu contraseña"
                            autoComplete="current-password"
                            disabled={loading}
                        />
                    </div>

                    <button 
                        type="submit" 
                        className="btn-login"
                        disabled={loading}
                    >
                        <FaSignInAlt />
                        {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                    </button>
                </form>

                <div className="login-footer">
                    <small>© {new Date().getFullYear()} - Panel de Administración</small>
                </div>
            </div>
        </section>
    );
};

export default LoginPage;