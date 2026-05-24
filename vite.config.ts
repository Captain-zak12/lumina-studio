import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      // During local dev, forward /api calls to your live Vercel deployment
      '/api': {
        target: 'https://www.lumina-studio.in',
        changeOrigin: true,
        secure: true,
      }
    }
  }
})
