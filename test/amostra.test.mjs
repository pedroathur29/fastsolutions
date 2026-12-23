import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { construir } from './ajuda.mjs';

const internas = ['cfo-as-a-service/', 'ia-e-seguranca/', 'politica-de-privacidade/'];
let ler, pagina, principal;
before(() => {
  ({ ler } = construir());
  pagina = ler('amostra/index.html');
  principal = ler('index.html');
});
const main = (html) => html.match(/<main[\s\S]*<\/main>/)[0];
const camada = () => ['Imersao', 'ImersaoEstilo'].map((n) => readFileSync(new URL(`../src/components/${n}.astro`, import.meta.url), 'utf8')).join('');

test('a amostra e as páginas internas são cópias fiéis da página de teste', () => {
  for (const p of ['', ...internas]) {
    const original = main(ler(`teste/${p}index.html`)).replaceAll('/teste/', '/amostra/');
    assert.ok(main(ler(`amostra/${p}index.html`)) === original, p || 'início');
  }
});

test('quem navega pela amostra não sai dela', () => {
  for (const p of ['', ...internas]) {
    const html = ler(`amostra/${p}index.html`);
    assert.doesNotMatch(html, /href="[^"]*\/teste\//, p);
    assert.match(html, /class="topo__logo" href="\/amostra\/"/);
    assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  }
});

test('só a amostra recebe a camada de movimento', () => {
  for (const p of ['', ...internas]) {
    assert.match(ler(`amostra/${p}index.html`), /data-imersao/);
    assert.doesNotMatch(ler(`teste/${p}index.html`), /data-imersao/);
  }
  assert.doesNotMatch(principal, /data-imersao|\/amostra\//);
});

test('o movimento respeita quem o desligou, não se repete e só usa cores da marca', () => {
  const c = camada();
  assert.match(c, /if \(parado\) return;/);
  assert.match(c, /@media \(prefers-reduced-motion: no-preference\)/);
  assert.doesNotMatch(c, /infinite|iterations|setInterval/);
  // As cores vêm das variáveis do site; os códigos só servem para reconhecer partes dos desenhos.
  assert.doesNotMatch(c.match(/<style[\s\S]*<\/style>/)[0].replace(/\[fill="[^"]*"\]/g, ''), /#[0-9a-f]{3,6}\b/i);
});

test('as animações ligadas à rolagem chegam inteiras ao navegador', () => {
  // No começo da página: no fim, a abertura pisca e a passagem entre páginas é recusada.
  assert.match(pagina.match(/<head>[\s\S]*<\/head>/)[0], /@view-transition/);
  assert.match(pagina, /animation-timeline: scroll\(root\)/);
  assert.match(pagina, /view-timeline-name: --secao/);
  assert.doesNotMatch(pagina, /animation:[^;}]*(scroll\(|view\()/);
});

test('o que acompanha a rolagem só move, sem redesenhar nem mudar tamanhos', () => {
  const quadros = Object.fromEntries([...camada().matchAll(/@keyframes ([\w-]+) (\{.*\})\n/g)].map((m) => [m[1], m[2]]));
  assert.ok(quadros.regua && quadros['abre-secao'] && quadros.recolhe);
  for (const q of Object.values(quadros)) assert.doesNotMatch(q, /clip-path|width|height|margin|--/);
});
