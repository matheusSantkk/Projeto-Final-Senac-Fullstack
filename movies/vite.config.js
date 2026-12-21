import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Imagens em public/api/imagem são servidas pelo próprio Vite
      "^/api/(?!imagem/)": "http://127.0.0.1:5000",
    },
  },
  preview: {
    proxy: {
      // Imagens em public/api/imagem são servidas pelo próprio Vite
      "^/api/(?!imagem/)": "http://127.0.0.1:5000",
    },
  },
})
