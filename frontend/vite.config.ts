import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages project-site support; local development stays at the root.
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_PATH || '/',
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'framer-motion': ['framer-motion']
        }
      }
    }
  }
})
