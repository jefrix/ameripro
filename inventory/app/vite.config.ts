import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Source lives in inventory/app/. `npm run build` writes the static site
// one level up, into inventory/ (index.html + assets/), so GitHub Pages
// serves it at /inventory/ with no server build step.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: '..',
    emptyOutDir: false,
    assetsDir: 'assets',
  },
})
