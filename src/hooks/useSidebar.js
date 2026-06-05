// hooks/useSidebar.js

import { useState, useEffect, useCallback } from 'react';

export const useSidebar = () => {
    const [isCollapsed, setIsCollapsed] = useState(() => {
        const saved = localStorage.getItem('sidebar_collapsed');
        return saved ? JSON.parse(saved) : false;
    });
    
    const [isMobile, setIsMobile] = useState(window.innerWidth < 640); // 40rem = 640px
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    // Detectar cambios de tamaño de pantalla
    useEffect(() => {
        const handleResize = () => {
            const mobile = window.innerWidth < 640;
            setIsMobile(mobile);
            
            // En móvil, cerrar el sidebar automáticamente
            if (mobile) {
                setIsMobileOpen(false);
            }
        };
        
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Guardar estado en localStorage (solo en escritorio)
    useEffect(() => {
        if (!isMobile) {
            localStorage.setItem('sidebar_collapsed', JSON.stringify(isCollapsed));
        }
    }, [isCollapsed, isMobile]);

    const toggleSidebar = useCallback(() => {
        if (isMobile) {
            setIsMobileOpen(prev => !prev);
        } else {
            setIsCollapsed(prev => !prev);
        }
    }, [isMobile]);

    const closeMobileSidebar = useCallback(() => {
        setIsMobileOpen(false);
    }, []);

    // El ancho del sidebar según el contexto
    const getSidebarWidth = () => {
        if (isMobile) return 0; // En móvil, no ocupa espacio
        return isCollapsed ? 60 : 250; // En escritorio, colapsado o expandido
    };

    return {
        isCollapsed,
        isMobile,
        isMobileOpen,
        toggleSidebar,
        closeMobileSidebar,
        sidebarWidth: getSidebarWidth(),
        // Nueva propiedad: qué clase debe tener el sidebar
        sidebarClass: isMobile 
            ? `mobile ${isMobileOpen ? 'mobile-open' : ''}`
            : isCollapsed ? 'collapsed' : ''
    };
};