import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // As imagens de /api/imagem ficam em public/; o resto de /api vai para o Flask.
      "^/api/(?!imagem/)": "http://127.0.0.1:5000",
    },
  },
  preview: {
    proxy: {
      // As imagens de /api/imagem ficam em public/; o resto de /api vai para o Flask.
      "^/api/(?!imagem/)": "http://127.0.0.1:5000",
    },
  },
})
