import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Las llamadas relativas /api/* (sesión por cookies, local o túnel) se
// reenvían al backend local en dev y en preview.
const apiProxy = {
  '/api': {
    target: 'http://127.0.0.1:8000',
    changeOrigin: true,
  },
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Escucha en 127.0.0.1 (IPv4): cloudflared conecta a localhost/127.0.0.1 y
    // el navegador local también entra. Sin esto Vite queda sólo en [::1] y el
    // túnel recibe conexión rechazada.
    host: '127.0.0.1',
    port: 5173,
    allowedHosts: ['.trycloudflare.com'],
    proxy: apiProxy,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    proxy: apiProxy,
  },
})
