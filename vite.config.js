import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Separa las dependencias grandes para que se cacheen entre deploys y
        // el bundle de la tienda no cargue con todo el panel de administración.
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-ui': ['react-icons', 'react-toastify', 'react-spinners'],
          'vendor-recaptcha': ['react-google-recaptcha'],
        },
      },
    },
  },
})
