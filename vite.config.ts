import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const version = readFileSync(new URL('./VERSION', import.meta.url), 'utf8').trim()

export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  define: {
    __FOLIO_VERSION__: JSON.stringify(version),
  },
  build: {
    outDir: 'dist',
    target: 'chrome111',
    cssTarget: 'chrome111',
  },
})
