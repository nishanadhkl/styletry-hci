import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  publicDir: mode === "pages" ? false : "public",
  resolve: { alias: {
    '@entry': fileURLToPath(new URL(mode === 'pages' ? './src/Showcase.jsx' : './src/App.jsx', import.meta.url)),
  } },
}));
