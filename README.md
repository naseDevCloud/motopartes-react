# Motopartes - Frontend (React + Vite)

Interfaz de usuario para tienda de repuestos de motocicletas con catálogo, carrito y seguimiento de cotizaciones.

## 🚀 Tecnologías

- **React 18**
- **Vite 5**
- **React Router DOM**
- **Axios** - Peticiones HTTP
- **React Toastify** - Notificaciones
- **react-google-recaptcha** - Verificación CAPTCHA
- **CSS Modules** (próximamente)

## 📁 Estructura del Proyecto
motopartes-react/
├── src/
│ ├── assets/ # Imágenes estáticas
│ ├── components/ # Componentes reutilizables
│ │ ├── admin/ # Panel administrativo
│ │ ├── cart/ # Carrito de compras
│ │ ├── checkout/ # Proceso de pago
│ │ ├── home/ # Página principal
│ │ ├── landing/ # Landing page garage
│ │ ├── products/ # Catálogo de productos
│ │ ├── product-detail/ # Detalle de producto
│ │ ├── tracking/ # Seguimiento de cotizaciones
│ │ └── ui/ # Componentes UI comunes
│ ├── constants/ # Constantes
│ ├── contexts/ # Contextos React
│ ├── hooks/ # Hooks personalizados
│ ├── layouts/ # Layouts
│ ├── pages/ # Páginas
│ │ ├── admin/ # Páginas admin
│ │ ├── garage/ # Landing garage
│ │ └── public/ # Páginas públicas
│ ├── services/ # API services
│ ├── styles/ # Archivos CSS
│ │ ├── admin/ # Estilos admin
│ │ ├── cart/ # Estilos carrito
│ │ ├── checkout/ # Estilos checkout
│ │ ├── home/ # Estilos home
│ │ ├── landing/ # Estilos landing
│ │ ├── products/ # Estilos productos
│ │ ├── ui/ # Estilos UI
│ │ └── ...
│ └── utils/ # Utilidades
├── public/ # Archivos públicos
├── .env # Variables de entorno
└── package.json

text

## ⚙️ Instalación

### 1. Instalar dependencias

```bash
npm install
2. Configurar variables de entorno
Copia .env.example a .env:

env
VITE_API_URL=http://localhost:8000/api
VITE_RECAPTCHA_SITE_KEY=tu-site-key
3. Iniciar servidor de desarrollo
bash
npm run dev
4. Build para producción
bash
npm run build
📱 Breakpoints Responsive
Dispositivo	Rango	CSS
Móvil pequeño	≤ 30rem (480px)	@media (max-width: 30rem)
Móvil grande	≤ 40rem (640px)	@media (max-width: 40rem)
Tablet	40.01rem - 48rem	@media (min-width: 40.01rem) and (max-width: 48rem)
Tablet grande	48.01rem - 64rem	@media (min-width: 48.01rem) and (max-width: 64rem)
Laptop	64.01rem - 80rem	@media (min-width: 64.01rem) and (max-width: 80rem)
Desktop	≥ 80.01rem	@media (min-width: 80.01rem)
🎨 Sistema de Diseño
Variables CSS
css
/* Colores */
--bgprimary, --fontcolor, --bgNavbar, --bgItem
--stepbg: rgb(255, 73, 73) /* Color principal */

/* Tipografía */
--text-xs: 0.75rem (12px)
--text-sm: 0.875rem (14px)
--text-base: 1rem (16px)
--text-lg: 1.125rem (18px)
--text-xl: 1.25rem (20px)
--text-2xl: 1.5rem (24px)

/* Espaciado */
--space-1: 0.25rem (4px)
--space-2: 0.5rem (8px)
--space-3: 0.75rem (12px)
--space-4: 1rem (16px)
--space-5: 1.5rem (24px)
--space-6: 2rem (32px)
🔌 Conexión con Backend
El frontend se conecta al backend Django en:

text
http://localhost:8000/api/
Configurado en src/services/api.js.

📝 Scripts Disponibles
bash
npm run dev       # Desarrollo
npm run build     # Build producción
npm run preview   # Previsualizar build
npm run lint      # Lint
📄 Licencia
Proyecto privado - Todos los derechos reservados.

text

---
