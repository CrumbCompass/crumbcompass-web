import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // This adds proper SPA history fallback
    historyApiFallback: true,
    proxy: {
      // Proxy all API calls to the FastAPI backend
      // FastAPI serves all routes under /api/v1/
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
      // Legacy endpoints for backwards compatibility
      // These will be forwarded to /api/v1/* endpoints
      '/auth': {
        target: 'http://localhost:8000/api/v1',
        changeOrigin: true,
        secure: false,
      },
      '/bakeries': {
        target: 'http://localhost:8000/api/v1',
        changeOrigin: true,
        secure: false,
      },
      '/products': {
        target: 'http://localhost:8000/api/v1',
        changeOrigin: true,
        secure: false,
      },
      '/users': {
        target: 'http://localhost:8000/api/v1',
        changeOrigin: true,
        secure: false,
      },
      '/categories': {
        target: 'http://localhost:8000/api/v1',
        changeOrigin: true,
        secure: false,
      },
      // Legacy review aliases live under the /reviews router in FastAPI v2
      '/bakeryreviews': {
        target: 'http://localhost:8000/api/v1/reviews',
        changeOrigin: true,
        secure: false,
      },
      '/productreviews': {
        target: 'http://localhost:8000/api/v1/reviews',
        changeOrigin: true,
        secure: false,
      }
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
      },
    },
    // Add proper sourcemaps for debugging
    sourcemap: true,
  },
})