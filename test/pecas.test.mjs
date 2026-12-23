import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { construir, textoVisivel } from './ajuda.mjs';
import { prepararPeca } from '../src/lib/peca.ts';

let site, html, principal, ia, cfo, privacidade;
before(() => {
  site = construir({ BASE_PATH: '/fastsolutions/' });
  html = site.ler('teste/index.html');
  principal = site.ler('index.html');
  ia = site.ler('teste/ia-e-seguranca/index.html');
  cfo = site.ler('teste/cfo-as-a-service/index.html');
  privacidade = site.ler('teste/politica-de-privacidade/index.html');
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
  assert.deepEqual(pecas(secao('ia')), ['fluxo']);
  assert.deepEqual(pecas(ia), ['regras']);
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
  assert.equal([...cfo.matchAll(/class="icone"/g)].length, 6);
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

test('prepararPeca aumenta só as letras pequenas', () => {
  const s = prepararPeca('<svg viewBox="0 0 9 9"><text font-size="12" letter-spacing="0.96">A</text><text style="font-size:20px;letter-spacing:0.06em">B</text></svg>', 'p', undefined, 14);
  assert.match(s, /<text font-size="14">A/);
  assert.match(s, /<text style="font-size:20px;letter-spacing:0.06em">B/);
});

test('na versão nova nenhum conteúdo depende de JavaScript para aparecer', () => {
  for (const p of [html, ia, cfo, privacidade]) assert.doesNotMatch(p, /data-contar|data-animar|classList\.add\('js'\)|surgir/);
  assert.match(textoVisivel(secao('trajetoria')), /Mais de 20 anos.*Mais de R\$ 50 milhões.*Mais de R\$ 20 milhões.*Mais de R\$ 3 milhões por ano/);
});

test('o rodapé da versão nova não traz a frase que falta aprovar e leva à política', () => {
  for (const p of [html, ia, cfo, privacidade]) {
    assert.doesNotMatch(p, /CFO sob demanda/i);
    assert.match(p, /<a href="\/fastsolutions\/teste\/politica-de-privacidade\/">Política de Privacidade<\/a>/);
    assert.match(p, /class="topo__logo" href="\/fastsolutions\/teste\/"/);
    assert.match(p, /<meta name="robots" content="noindex, nofollow">/);
  }
  assert.match(textoVisivel(privacidade), /Rascunho: falta validação do sócio-fundador/);
});

test('o que saiu da página de teste está nas páginas internas, e a página leva a elas', () => {
  assert.match(html, /href="\/fastsolutions\/teste\/ia-e-seguranca\/"/);
  assert.match(html, /href="\/fastsolutions\/teste\/cfo-as-a-service\/"/);
  // Um trecho de cada parte que mudou de página.
  const vistas = { cfo: textoVisivel(cfo), ia: textoVisivel(ia) };
  for (const trecho of ['O que não está incluído', 'Base', 'Gestão', 'Direção']) assert.ok(vistas.cfo.includes(trecho), trecho);
  for (const trecho of ['Seus dados', 'Uma pessoa faz']) assert.ok(vistas.ia.includes(trecho), trecho);
  for (const p of [ia, cfo, privacidade]) assert.match(p, /<a href="\/fastsolutions\/teste\/[^"]*"[^>]*>Voltar para a página inicial<\/a>/);
});
