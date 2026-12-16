import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { construir, textoVisivel } from './ajuda.mjs';

let html;
before(() => {
  html = construir().ler('index.html');
});

test('menu do celular fecha ao tocar num item', () => {
  assert.match(html, /<script[^>]*>[\s\S]*topo__celular[\s\S]*\.open\s*=\s*false[\s\S]*<\/script>/);
});

test('seção "Como a IA entra" tem botão com a mensagem própria', () => {
  const ia = html.match(/<section[^>]*id="ia"[\s\S]*?<\/section>/)[0];
  const textos = [...ia.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map((m) =>
    new URL(m[1].replaceAll('&amp;', '&')).searchParams.get('text'));
  assert.ok(textos.includes('Olá! Quero usar IA na empresa com controle. Como funcionam a aprovação e os dados?'));
});

test('a oferta mostra a sequência dos três passos', () => {
  assert.ok(textoVisivel(html).includes('Diagnóstico → CFO as a Service → Reestruturação com IA'));
});

test('botão fixo do WhatsApp com contraste suficiente', () => {
  const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
  const bloco = css.match(/\.whats-fixo \{[\s\S]*?\}/)[0];
  assert.match(bloco, /background: #18773f;/);
});
