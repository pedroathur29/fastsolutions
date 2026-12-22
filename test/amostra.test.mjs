import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { construir, textoVisivel } from './ajuda.mjs';

let principal, pagina;
before(() => {
  const { ler } = construir();
  principal = ler('index.html');
  pagina = ler('amostra/index.html');
});
const main = (html) => html.match(/<main[\s\S]*<\/main>/)[0];

test('a amostra fica fora dos buscadores e a principal não aponta para ela', () => {
  assert.match(pagina, /<meta name="robots" content="noindex, nofollow">/);
  assert.doesNotMatch(principal, /\/amostra\//);
});

test('o topo traz a frase do site e o mosaico descrito para quem não vê', () => {
  assert.match(pagina, /<h1[^>]*>Um CFO para a sua empresa, com IA para reduzir custos\.<\/h1>/);
  assert.match(pagina, /class="mosaico"[^>]*role="img"[^>]*aria-label="[^"]{20,}"/);
});

test('os 9 sinais são balões, cada um com a sua mensagem de WhatsApp', () => {
  const s = main(pagina).match(/<section[^>]*id="sinais"[\s\S]*?<\/section>/)[0];
  const textos = [...s.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map((m) =>
    new URL(m[1].replaceAll('&amp;', '&')).searchParams.get('text'));
  assert.equal(new Set(textos).size, 9);
});

test('os três serviços são cartões, com textos iguais aos da principal', () => {
  const s = main(pagina).match(/<section[^>]*id="como-funciona"[\s\S]*?<\/section>/)[0];
  assert.equal([...s.matchAll(/<li class="cartao[\s"]/g)].length, 3);
  assert.deepEqual([...s.matchAll(/class="cartao__num"[^>]*>([^<]+)</g)].map((m) => m[1]), ['Passo 1', 'Passo 2', 'Passo 3']);
  assert.match(s, /<summary[^>]*>O que inclui o diagnóstico</);
  const original = textoVisivel(main(principal));
  const blocos = [...s.matchAll(/<(h2|h3|p|li)\b(?![^>]*class="cartao)[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => textoVisivel(m[2]));
  assert.ok(blocos.length > 12);
  assert.deepEqual(blocos.filter((t) => !original.includes(t)), []);
});

test('todo link interno do menu leva a uma seção que existe na página', () => {
  const topo = pagina.match(/<header[\s\S]*?<\/header>/)[0];
  const alvos = [...topo.matchAll(/href="\/amostra\/#([\w-]+)"/g)].map((m) => m[1]);
  assert.ok(alvos.length >= 3);
  assert.doesNotMatch(topo, /href="\/#/);
  for (const id of alvos) assert.match(pagina, new RegExp(`<section[^>]*id="${id}"`), id);
});

test('nenhum colchete aparece sem destaque', () => {
  const corpo = textoVisivel(main(pagina).replace(/<mark class="pendente[^"]*"[^>]*>[\s\S]*?<\/mark>/g, ''));
  assert.doesNotMatch(corpo, /\[/);
});

test('só cores da marca e nenhuma animação sem fim', () => {
  const pasta = new URL('../src/components/amostra/', import.meta.url);
  const codigo = readdirSync(pasta).map((f) => readFileSync(new URL(f, pasta), 'utf8')).join('\n');
  assert.doesNotMatch(codigo, /infinite/);
  const permitidas = new Set(['#8fb0ff', '#c7d6fb', '#c9d3e1']); // tons claros do azul e do cinza da marca
  assert.deepEqual([...new Set(codigo.match(/#[0-9a-f]{6}\b/gi) ?? [])].filter((c) => !permitidas.has(c)), []);
});

test('a amostra tem todas as seções da principal', () => {
  const ids = (h) => [...main(h).matchAll(/<section[^>]*\sid="([\w-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids(principal).filter((id) => !ids(pagina).includes(id)), []);
});

test('nenhum texto das seções da principal ficou de fora', () => {
  const limpa = main(principal).replace(/<script[\s\S]*?<\/script>|<figure[\s\S]*?<\/figure>|<ol class="linha-tempo[\s\S]*?<\/ol>|<thead>[\s\S]*?<\/thead>|<li class="passo[^>]*>/g, '');
  const corpo = limpa.slice(limpa.search(/<section[^>]*id="sinais"/));
  const tudo = textoVisivel(main(pagina));
  const blocos = [...corpo.matchAll(/<(h2|h3|h4|p|li|dt|dd|th|td|summary)\b[^>]*>([\s\S]*?)<\/\1>/g)]
    .map((m) => textoVisivel(m[2]))
    .filter((t) => t.length > 3 && t !== 'Tarefa' && !/Isso acontece aqui|Detalhes mais abaixo|→/.test(t));
  assert.ok(blocos.length > 150);
  assert.deepEqual(blocos.filter((t) => !tudo.includes(t)), []);
});

test('sem JavaScript as cenas ficam montadas: áreas e etapas já estão no HTML', () => {
  const cfo = main(pagina).match(/<section[^>]*id="cfo"[\s\S]*?<\/section>/)[0];
  assert.equal([...cfo.matchAll(/<li class="area[\s"]/g)].length, 6);
  assert.equal([...pagina.matchAll(/<li class="etapa[\s"]/g)].length, 5);
  assert.doesNotMatch(pagina, /<html[^>]*class="[^"]*(efeitos|cena)/);
});

test('os efeitos respeitam quem desligou animações', () => {
  const js = readFileSync(new URL('../src/components/amostra/Efeitos.astro', import.meta.url), 'utf8');
  assert.match(js, /prefers-reduced-motion: reduce[\s\S]*?return;/);
});

test('ids não se repetem na página', () => {
  const ids = [...pagina.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
});

test('a faixa de letras gigantes é só enfeite: não é lida em voz alta', () => {
  assert.match(pagina, /<div class="faixa[\s"][^>]*aria-hidden="true"/);
});

test('o mosaico reage ao ponteiro e o círculo cobre a tela no fim da cena', () => {
  const js = readFileSync(new URL('../src/components/amostra/Efeitos.astro', import.meta.url), 'utf8');
  assert.match(js, /pointerover/);
  assert.match(js, /cobrir/);
});
