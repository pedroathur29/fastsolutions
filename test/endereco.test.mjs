import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { construir } from './ajuda.mjs';

const semColecao = fileURLToPath(new URL('../src/content/artigos', import.meta.url));

test('numa subpasta (GitHub Pages), todo endereço interno leva o prefixo e os arquivos existem', () => {
  const { ler, existe } = construir({ BASE_PATH: '/fastsolutions/', ARTIGOS_DIR: semColecao });
  const html = ler('index.html') + ler('amostra/index.html');
  const internos = [...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1]);
  assert.ok(internos.length > 8);
  for (const e of internos) assert.ok(e.startsWith('/fastsolutions/'), `sem prefixo: ${e}`);
  for (const e of internos.filter((e) => /\.(svg|css|js)$/.test(e))) {
    assert.ok(existe(e.replace('/fastsolutions/', '')), `não existe: ${e}`);
  }
});
