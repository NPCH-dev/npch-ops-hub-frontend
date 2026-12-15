import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // new value at every build -> the embedded legacy.html is never served from a stale browser cache
  define: { __BUILD_ID__: JSON.stringify(String(Date.now())) },
})
