import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { construir, textoVisivel } from './ajuda.mjs';
import { prepararPeca } from '../src/lib/peca.ts';

let site, html, principal;
before(() => {
  site = construir({ BASE_PATH: '/fastsolutions/' });
  html = site.ler('teste/index.html');
  principal = site.ler('index.html');
});
const secao = (id) => html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`))?.[0] ?? '';
const pecas = (h) => [...h.matchAll(/<figure[^>]*class="figura figura--([\w]+)/g)].map((m) => m[1]);
const peca = (nome) => html.match(new RegExp(`<figure[^>]*class="figura figura--${nome}[\\s"][\\s\\S]*?</figure>`))[0];

test('prepararPeca tira fontes da internet e separa os identificadores', () => {
  const s = prepararPeca('<svg width="10" height="5" viewBox="0 0 10 5"><style>@import url("https://x")</style><g id="a"/><rect fill="url(#a)"/></svg>', 'p', '1 1 8 3');
  assert.equal(s, '<svg viewBox="1 1 8 3"><g id="p-a"/><rect fill="url(#p-a)"/></svg>');
});

test('cada peça do pacote entra na seção indicada no guia', () => {
  assert.deepEqual(pecas(html.match(/<section class="hero[\s\S]*?<\/section>/)[0]), ['painel']);
  assert.deepEqual(pecas(secao('sinais')), ['iceberg']);
  assert.deepEqual(pecas(secao('como-funciona')), ['passos']);
  assert.deepEqual(pecas(secao('cfo')), ['comparativo', 'relatorio']);
  assert.deepEqual(pecas(secao('reestruturacao')), ['metodo', 'numeros', 'numeros', 'numeros', 'horas', 'cascata']);
  assert.deepEqual(pecas(secao('ia')), ['fluxo', 'regras']);
  assert.deepEqual(pecas(secao('para-quem')), ['escada']);
});

test('as etiquetas de exemplo continuam em todas as peças com números', () => {
  const etiqueta = { painel: 'DADOS ILUSTRATIVOS', relatorio: 'DADOS ILUSTRATIVOS', horas: 'EXEMPLO FICTÍCIO', cascata: 'EXEMPLO FICTÍCIO', fluxo: 'DADOS FICTÍCIOS' };
  for (const [nome, texto] of Object.entries(etiqueta)) {
    const versoes = peca(nome).split('figura__celular');
    for (const v of versoes) assert.ok(textoVisivel(v).includes(texto), `${nome}: ${texto}`);
  }
  const numeros = [...html.matchAll(/<figure[^>]*class="figura figura--numeros[\s\S]*?<\/figure>/g)];
  assert.equal(numeros.length, 3);
  assert.match(html, /<img[^>]*class="relatorio__celular"[^>]*alt="Dados ilustrativos\./);
});

test('nenhuma peça busca nada fora do site e nenhum identificador se repete', () => {
  assert.doesNotMatch(html, /fonts\.googleapis/);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
});

test('todo desenho tem descrição para leitor de tela', () => {
  for (const [f] of html.matchAll(/<figure[^>]*class="figura [\s\S]*?<\/figure>/g))
    for (const [svg] of f.matchAll(/<svg[^>]*>/g)) assert.match(svg, /role="(img|group)"[^>]*aria-label="[^"]{20,}"/);
});

test('os seis temas do CFO e os três passos têm ícone', () => {
  assert.equal([...secao('cfo').matchAll(/class="icone"/g)].length, 6);
  assert.equal([...secao('como-funciona').matchAll(/class="icone"/g)].length, 3);
  // As formas dos ícones mantêm as próprias medidas (sem elas, somem da tela).
  for (const [icone] of html.matchAll(/<span class="icone"[\s\S]*?<\/span>/g))
    for (const [rect] of icone.matchAll(/<rect[^>]*>/g)) assert.match(rect, /\swidth="/);
});

test('o link compartilhado mostra a imagem da marca', () => {
  assert.match(html, /<meta property="og:image" content="https:\/\/pedroathur29\.github\.io\/fastsolutions\/compartilhar\.png">/);
  assert.ok(site.existe('compartilhar.png'));
});

test('a principal e a amostra não recebem as peças', () => {
  for (const p of ['.', 'amostra']) assert.doesNotMatch(site.ler(`${p}/index.html`), /<figure[^>]*class="figura |<body[^>]*class="guia"/);
});

test('a página de teste fica fora dos buscadores e a principal não aponta para ela', () => {
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  assert.doesNotMatch(principal, /href="[^"]*\/teste/);
});

test('a página de teste tem todas as seções da principal, e o menu leva a elas', () => {
  const ids = (h) => [...h.matchAll(/<section[^>]*\sid="([\w-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids(principal).filter((id) => !ids(html).includes(id)), []);
  const menu = [...html.matchAll(/href="\/fastsolutions\/teste\/#([\w-]+)"/g)].map((m) => m[1]);
  assert.ok(menu.length >= 7);
  for (const id of menu) assert.ok(ids(html).includes(id), id);
});
