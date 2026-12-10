import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Block @astryxdesign/theme-neutral/fonts.css from emitting an external
      // Google Fonts @import into the production CSS bundle (GDPR compliance).
      '@astryxdesign/theme-neutral/fonts.css': fileURLToPath(
        new URL('./src/styles/empty-fonts.css', import.meta.url),
      ),
    },
  },
});
