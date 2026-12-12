import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ command, mode }) => {
  /* The public address of the site. Link previews need the full URL of their picture, and they read it from the
   * HTML without running any script, so it is written in at build time. */
  const env = loadEnv(mode, import.meta.dirname);
  const siteUrl = (env.VITE_SITE_URL ?? '').replace(/\/+$/, '');
  const apiTarget = env.VITE_API_TARGET || 'http://localhost:4001';
  if (command === 'build' && !siteUrl) console.warn('VITE_SITE_URL is not set: link previews will not find og.jpg.');

  return {
    define: { 'import.meta.env.VITE_SITE_URL': JSON.stringify(siteUrl) },
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
    server: { port: 5174, strictPort: true, proxy: { '/api': apiTarget } },
  };
});
