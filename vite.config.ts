import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// The SPA always calls /api on its own origin: the backend serves the build, and in development Vite forwards /api.
const backend = process.env.LIBRARY_BACKEND ?? 'http://127.0.0.1:8080'

export default defineConfig({
  plugins: [react()],
  server: { port: 5373, strictPort: true, proxy: { '/api': backend } },
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: { output: { manualChunks: { mui: ['@mui/material', '@emotion/react', '@emotion/styled'] } } },
  },
  test: {
    environment: 'jsdom',
    environmentOptions: { jsdom: { url: 'http://localhost/' } },
    setupFiles: './src/test/setup.ts',
    include: ['src/**/*.test.{ts,tsx}'],
    testTimeout: 20000,
  },
})
