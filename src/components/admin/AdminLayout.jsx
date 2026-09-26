import '../../styles/admin/admin.css';
import '../../styles/admin/login.css';
import AdminSidebar from './AdminSidebar';
import { useSidebar } from '../../hooks/useSidebar';
import { FaBars } from 'react-icons/fa';

/**
 * Layout base para todas las páginas del admin
 * Incluye sidebar, botón móvil y estructura común
 */
const AdminLayout = ({ children }) => {
    const {
        isCollapsed,
        isMobile,
        isMobileOpen,
        toggleSidebar,
        closeMobileSidebar,
        sidebarWidth,
        sidebarClass
    } = useSidebar();

    return (
        <section className="section-dash">
            {/* Sidebar - ahora maneja sus propias rutas internamente */}
            <AdminSidebar
                isCollapsed={isCollapsed}
                isMobile={isMobile}
                isMobileOpen={isMobileOpen}
                sidebarClass={sidebarClass}
                onToggle={toggleSidebar}
                onCloseMobile={closeMobileSidebar}
            />

            {/* Contenido principal */}
            <div 
                className="content-dash"
                style={{ marginLeft: isMobile ? 0 : sidebarWidth }}
            >
                {/* Botón menú móvil */}
                {isMobile && (
                    <button 
                        className="btn-mobile-admin"
                        onClick={toggleSidebar}
                    >
                        <FaBars />
                    </button>
                )}

                {children}
            </div>
        </section>
    );
};

export default AdminLayout;