import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth': 'http://localhost:3000',
      '/cooperativas': 'http://localhost:3000',
      '/productos': 'http://localhost:3000',
      '/pedidos': 'http://localhost:3000',
      '/ventas': 'http://localhost:3000',
    },
  },
});
