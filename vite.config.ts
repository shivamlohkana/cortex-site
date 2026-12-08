import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// GitHub Pages serves the site from /cortex-site/; dev stays at /.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/cortex-site/' : '/',
  plugins: [react(), tailwindcss()],
}))
