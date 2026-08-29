import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './', // Ensures assets load properly on GitHub Pages (https://jk9120.github.io/JGN-AI/)
  server: {
    host: true, // Allows access from mobile devices on the same Wi-Fi/Network
    port: 3000,
    open: true
  }
});
