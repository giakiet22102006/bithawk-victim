import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ command, mode }) => {
  /* The public address of the site. Link previews need the full URL of their picture, and they read it from the
   * HTML without running any script, so it is written in at build time. */
  const siteUrl = (loadEnv(mode, import.meta.dirname).VITE_SITE_URL ?? '').replace(/\/+$/, '');
  if (command === 'build' && !siteUrl) console.warn('VITE_SITE_URL is not set: link previews will not find og.jpg.');

  return {
    define: { 'import.meta.env.VITE_SITE_URL': JSON.stringify(siteUrl) },
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
    server: { proxy: { '/api': 'http://localhost:4000' } },
  };
});
