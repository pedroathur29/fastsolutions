import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { construir, textoVisivel } from './ajuda.mjs';

let html;
before(() => {
  html = construir().ler('index.html');
});

const secao = (id) => html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`))?.[0] ?? '';
const demos = () => [...html.matchAll(/<figure[^>]*class="demo[\s"][\s\S]*?<\/figure>/g)].map((m) => m[0]);

test('há telas de demonstração e todas dizem "Dados fictícios"', () => {
  assert.ok(demos().length >= 3, `só ${demos().length}`);
  for (const d of demos()) assert.ok(textoVisivel(d).includes('Dados fictícios'));
});

test('o topo tem o painel de caixa, e os números já vêm no HTML, sem depender de animação', () => {
  const hero = html.match(/<section class="hero[\s\S]*?<\/section>/)[0];
  const t = textoVisivel(hero);
  assert.ok(t.includes('R$ 184.300'));
  assert.ok(t.includes('212'));
});

test('os três passos aparecem como linha do tempo', () => {
  assert.match(secao('como-funciona'), /<ol[^>]*class="linha-tempo[\s"]/);
});

test('o exemplo fictício tem barras proporcionais de antes e depois', () => {
  const r = secao('reestruturacao');
  const barras = [...r.matchAll(/class="barra barra--(antes|depois)"[^>]*style="--valor:\s*(\d+)/g)].map((m) => Number(m[2]));
  assert.deepEqual(barras, [60, 8, 50, 15, 24, 8, 40, 16]);
});

test('os textos longos ficam recolhidos', () => {
  assert.match(secao('como-funciona'), /<details[\s\S]*?O que inclui/);
  assert.match(secao('cfo'), /<details[\s\S]*?Saldo de todas as contas/);
  assert.match(secao('trajetoria'), /<details[\s\S]*?Custos, contratos e compras/);
});

test('o movimento respeita quem desligou animações', () => {
  assert.match(html, /prefers-reduced-motion/);
});

test('no celular a linha do tempo fica na vertical, sem quebrar palavras', () => {
  const css = readFileSync(new URL('../src/styles/demos.css', import.meta.url), 'utf8');
  assert.match(css, /@media \(max-width: 560px\) \{\s*\.linha-tempo \{ grid-template-columns: 1fr;/);
  assert.doesNotMatch(css, /overflow-wrap: anywhere/);
});

test('enquanto está em avaliação, o site pede para não aparecer nos buscadores', () => {
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
});
