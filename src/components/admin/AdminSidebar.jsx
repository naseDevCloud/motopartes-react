// components/admin/AdminSidebar.jsx

import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
    FaChartBar, FaBox, FaEdit, FaCog, FaSignOutAlt, 
    FaChevronLeft, FaChevronRight, FaBars, FaTimes,FaClock 
} from 'react-icons/fa';

import { useAuth } from '../../contexts/AuthContext';

const ICON_MAP = {
    FaChartBar: FaChartBar,
    FaBox: FaBox,
    FaEdit: FaEdit,
    FaClock : FaClock,
    FaCog: FaCog,
};

// Rutas mapeadas a cada item del sidebar
const SIDEBAR_ROUTES = {
    'dashboard': '/admin',
    'cotizaciones': '/admin/cotizaciones',
    'productos': '/admin/productos',
    'configuracion': '/admin/configuracion',
};

const AdminSidebar = ({ 
    isCollapsed,
    isMobile,
    isMobileOpen,
    sidebarClass,
    onToggle,
    onCloseMobile 
}) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout } = useAuth();

    // Determinar qué item está activo basado en la ruta actual
    const getActiveItem = () => {
        const path = location.pathname;
        if (path === '/admin') return 'dashboard';
        if (path.includes('/admin/cotizaciones')) return 'cotizaciones';
        if (path.includes('/admin/productos')) return 'productos';
        if (path.includes('/admin/horarios')) return 'horarios';
        if (path.includes('/admin/configuracion')) return 'configuracion';
        return 'dashboard';
    };

    const activeItem = getActiveItem();

    // Items del sidebar con sus rutas
    const sidebarItems = [
        { id: 'dashboard', label: 'Dashboard', icon: 'FaChartBar', route: '/admin/panel-admin-main/' },
        { id: 'cotizaciones', label: 'Cotizaciones', icon: 'FaBox', route: '/admin/cotizaciones' },
        { id: 'productos', label: 'Productos', icon: 'FaEdit', route: '/admin/productos' },
        { id: 'horarios', label: 'Horarios', icon: 'FaClock', route: '/admin/horarios' },
        { id: 'configuracion', label: 'Configuración', icon: 'FaCog', route: '/admin/configuracion' },
    ];

    const handleItemClick = (itemId, route) => {
        navigate(route);
        if (isMobile && onCloseMobile) {
            onCloseMobile();
        }
    };

    const handleLogout = async () => {
        if (!confirm('¿Estás seguro de cerrar sesión?')) return;

        // Se usa el logout del AuthContext (no authService directamente):
        // así se limpian `user` y `token` en el estado global y el NavBar
        // vuelve a mostrar "Ingresar / Regístrate" al instante.
        await logout();
        navigate('/admin/login', { replace: true });
    };

    return (
        <>
            {/* Overlay para móvil */}
            {isMobile && isMobileOpen && (
                <div 
                    className="sidebar-overlay"
                    onClick={onCloseMobile}
                />
            )}

            {/* Sidebar */}
            <aside className={`sidebar-admin ${sidebarClass}`}>
                {/* Header */}
                <div className="sidebar-header">
                    {!(isCollapsed && !isMobile) && <h2>Admin Panel</h2>}
                    <button 
                        className="btn-toggle-sidebar"
                        onClick={onToggle}
                        title={
                            isMobile 
                                ? (isMobileOpen ? 'Cerrar menú' : 'Abrir menú')
                                : (isCollapsed ? 'Expandir menú' : 'Colapsar menú')
                        }
                    >
                        {isMobile ? (
                            isMobileOpen ? <FaTimes /> : <FaBars />
                        ) : (
                            isCollapsed ? <FaChevronRight /> : <FaChevronLeft />
                        )}
                    </button>
                </div>

                {/* Navegación */}
                <nav className="sidebar-nav">
                    {sidebarItems.map((item) => {
                        const IconComponent = ICON_MAP[item.icon];
                        const isActive = activeItem === item.id;
                        
                        return (
                            <button
                                key={item.id}
                                className={`nav-item ${isActive ? 'active' : ''}`}
                                onClick={() => handleItemClick(item.id, item.route)}
                                title={(isCollapsed && !isMobile) ? item.label : ''}
                            >
                                {IconComponent && <IconComponent />}
                                {(!isCollapsed || isMobile) && <span>{item.label}</span>}
                            </button>
                        );
                    })}
                </nav>

                {/* Footer */}
                <div className="sidebar-footer">
                    <button 
                        className="nav-item logout"
                        onClick={handleLogout}
                        title={(isCollapsed && !isMobile) ? 'Salir' : ''}
                    >
                        <FaSignOutAlt />
                        {(!isCollapsed || isMobile) && <span>Salir</span>}
                    </button>
                </div>
            </aside>
        </>
    );
};

export default React.memo(AdminSidebar);