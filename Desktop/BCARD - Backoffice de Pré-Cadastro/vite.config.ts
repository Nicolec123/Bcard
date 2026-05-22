/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'happy-dom',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('@tanstack')) return 'vendor-table';
          if (id.includes('date-fns')) return 'vendor-dates';
          if (id.includes('lucide-react')) return 'vendor-icons';
          if (id.includes('react-dom') || id.includes('react/')) return 'vendor-react';
        },
      },
    },
    target: 'es2020',
    cssMinify: true,
    sourcemap: false,
  },
  server: {
    port: 5173,
    proxy: {
      // Evita CORS em dev: o browser fala só com localhost; o Vite repassa à API pública de HMLG.
      '/api_employee_pre_boarding': {
        target: 'https://hmlg.portalbeneficiocerto.com.br',
        changeOrigin: true,
        secure: true,
      },
    },
  },
});
