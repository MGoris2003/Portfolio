import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'


// https://vite.dev/config/
export default defineConfig({
  // Relative base so the build works on a custom domain and under /Portfolio/
  base: './',
  plugins: [
      react(),
  ],
})
