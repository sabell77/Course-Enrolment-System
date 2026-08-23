import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    pool: 'threads',
    poolOptions: {
      threads: {
        singleThread: true, // Prevents Windows IPC timeouts with JSDOM
      },
    },
  },
});
