import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The dev server forwards API and poster requests to the Express backend on port 8000
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5175,
    allowedHosts: true, // lets a public tunnel address reach the dev server
    proxy: {
      '/api': 'http://localhost:8002',
      '/uploads': 'http://localhost:8002',
    },
  },
})
