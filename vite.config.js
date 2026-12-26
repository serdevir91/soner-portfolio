import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative addresses: the same build works at erdevirlabs.com/portfolio/ and in the
// GitHub Pages copy at /soner-portfolio/. BASE_PATH overrides it.
const base = process.env.BASE_PATH || './';

export default defineConfig({
  plugins: [react()],
  base,
  build: { chunkSizeWarningLimit: 1800 },
});
