/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    // Proxy para desarrollo (opcional, si prefieres usar proxy en lugar de CORS)
    // proxy: {
    //   '/api': {
    //     target: 'http://192.168.56.10:8000',
    //     changeOrigin: true,
    //   }
    // }
  },
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    css: true,
  },
})
