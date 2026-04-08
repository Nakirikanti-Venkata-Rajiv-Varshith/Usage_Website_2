import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001', 
        changeOrigin: true,
      },
    },
  },
})

// this is the most important it is communication bridge between my front-end
//  and backend that lives on 3001 port when ever my jsx says fetch/api it goes there
