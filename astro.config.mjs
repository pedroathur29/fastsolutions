import { defineConfig } from 'astro/config';

export default defineConfig({
  outDir: process.env.SAIDA ?? './dist',
  // A compactação apagava o espaço entre um negrito ou destaque e o texto seguinte.
  compressHTML: false,
});
