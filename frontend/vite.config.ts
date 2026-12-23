import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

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
    // Las llamadas relativas /api/* (túnel de Cloudflare o VITE_URL_BACKEND vacío)
    // se reenvían al backend local.
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
})
