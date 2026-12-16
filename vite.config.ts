import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative asset paths so the build works from any GitHub Pages subpath
  // (https://<user>.github.io/<repo>/) without knowing the repo name.
  base: './',
});
