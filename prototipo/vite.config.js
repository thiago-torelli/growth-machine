import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Respostas reais da API do projeto 30 (pasta fora do git — copiar à mão no outro computador).
      '@mock': fileURLToPath(new URL('../mock-api', import.meta.url)),
    },
  },
  server: { port: 5180, fs: { allow: ['..'] } },
})
