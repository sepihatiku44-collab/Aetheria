import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The Vite config runs in Node; keep this narrow declaration until Node types are installed.
declare const process: { env: Record<string, string | undefined> };

export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/Aetheria/' : '/',
  plugins: [react()],
  server: { port: 5173 },
  build: { target: 'es2022' }
});
