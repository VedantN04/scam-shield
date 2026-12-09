import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Two pages:
//   index.html  — the TrustLens front end (public/trustlens/app.js) on our backend (src/trustlens/main.js)
//   react.html  — the earlier React app (src/main.jsx), kept for reference
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        react: resolve(import.meta.dirname, 'react.html'),
      },
    },
  },
})
