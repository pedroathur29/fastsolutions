import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { construir } from './ajuda.mjs';

let principal, amostra;
before(() => {
  const { ler } = construir();
  principal = ler('index.html');
  amostra = ler('amostra/index.html');
});

const ilustracoes = (html) =>
  [...html.matchAll(/<figure[^>]*class="ilustracao ilustracao--(\w+)[^>]*>/g)].map((m) => m[1]);

test('as duas páginas têm ilustrações', () => {
  assert.deepEqual(ilustracoes(principal).sort(), ['conversa', 'ritmo', 'setores', 'vazamento']);
  assert.deepEqual(ilustracoes(amostra).sort(), ['conversa', 'setores', 'vazamento']);
});

test('cada desenho tem uma descrição para quem usa leitor de tela', () => {
  for (const html of [principal, amostra]) {
    for (const [f] of html.matchAll(/<figure[^>]*class="ilustracao [\s\S]*?<\/figure>/g)) {
      assert.match(f, /role="img"[^>]*aria-label="[^"]{20,}"/);
    }
  }
});

test('a página principal anima sinais, calendário, números e setores', () => {
  assert.match(principal, /<ul[^>]*class="sinais"[^>]*data-animar/);
  assert.match(principal, /<figure[^>]*ilustracao--ritmo[^>]*data-animar/);
  assert.match(principal, /<ul[^>]*class="numeros"[^>]*data-animar/);
  assert.match(principal, /data-contar="50"/);
});

test('os textos surgem ao rolar, sem ficar escondidos quando não há JavaScript', () => {
  for (const html of [principal, amostra]) {
    assert.match(html, /classList\.add\('surgir'\)/);
    assert.doesNotMatch(html, /class="[^"]*\bsurgir\b/);
  }
});
