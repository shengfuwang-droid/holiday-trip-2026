import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  esbuild: {
    legalComments: 'none',
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'es2022',
    minify: 'esbuild',
    cssMinify: true,
    chunkSizeWarningLimit: 600,
  },
});

