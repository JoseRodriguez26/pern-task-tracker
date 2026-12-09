import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The proxy sends any /api request from React to the Express server,
// so the frontend can just call fetch('/api/tasks').
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    proxy: { '/api': 'http://localhost:5000' },
  },
});
