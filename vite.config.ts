import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // For GitHub Pages deployment
  // Update this to match your repo name: base: '/your-repo-name/'
  base: process.env.GITHUB_PAGES === 'true' ? '/Tacos-tacos/' : '/',
})
