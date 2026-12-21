import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { adminServer } from './adminServer';

export default defineConfig({
  base: './',
  plugins: [adminServer(), react(), tailwindcss()],
});
