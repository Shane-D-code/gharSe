import react from '@vitejs/plugin-react'
import { TanStackQueryDevtools } from '@tanstack/react-query-devtools'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), TanStackQueryDevtools()],
  envPrefix: 'VITE_',
  server: {
    port: 5173,
  },
})
