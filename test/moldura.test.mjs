import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { construir, textoVisivel, textoCru } from './ajuda.mjs';

let html;
before(() => {
  html = construir().ler('index.html');
});

test('página em português com título e descrição da seção 0', () => {
  assert.match(html, /<html lang="pt-BR"/);
  assert.match(html, /<title>CFO as a Service com IA para PMEs \| Fast Solutions<\/title>/);
  assert.match(
    html,
    /<meta name="description" content="CFO as a Service para PMEs de qualquer setor: liderança financeira sênior e IA para reduzir custos, com a economia medida em reais\.">/,
  );
});

test('menu tem os 7 itens da seção 0, sem "Conteúdo"', () => {
  const nav = html.match(/<nav[^>]*aria-label="Seções"[\s\S]*?<\/nav>/)[0];
  const ancoras = [...nav.matchAll(/href="\/(#[a-z-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(
    [...new Set(ancoras)],
    ['#como-funciona', '#cfo', '#reestruturacao', '#ia', '#trajetoria', '#perguntas', '#contato'],
  );
  assert.doesNotMatch(textoVisivel(nav), /Conteúdo/);
});

test('rodapé traz as duas linhas da seção 12 e o WhatsApp', () => {
  const rodape = textoVisivel(html.match(/<footer class="rodape"[\s\S]*?<\/footer>/)[0]);
  assert.match(rodape, /CFO sob demanda com IA para pequenas e médias empresas/);
  assert.match(rodape, /\(19\) 99292-6588/);
  assert.match(rodape, /Fast Solution Assessoria Empresarial Ltda · CNPJ \[CNPJ\]/);
  assert.match(rodape, /não são resultados de clientes nem promessa para a sua empresa/);
});

test('há um botão fixo de WhatsApp com o número certo', () => {
  assert.match(html, /<a[^>]*class="whats-fixo"[^>]*href="https:\/\/wa\.me\/5519992926588\?text=/);
});

test('colchetes do rodapé ficam destacados como pendentes', () => {
  assert.match(html, /<mark class="pendente">\[CNPJ\]<\/mark>/);
});

test('nenhuma frase fica colada na seguinte', () => {
  const coladas = textoCru(html).match(/[a-zà-ú\]][.!?:;,][A-Za-zÀ-ú]/g) ?? [];
  assert.deepEqual(coladas, []);
});

test('logo e ícone existem em vetor, sem depender de fonte', () => {
  for (const arquivo of ['logo.svg', 'logo-escuro.svg', 'favicon.svg']) {
    const caminho = new URL(`../public/${arquivo}`, import.meta.url);
    assert.ok(existsSync(caminho), arquivo);
    assert.doesNotMatch(readFileSync(caminho, 'utf8'), /<text/);
  }
  assert.match(html, /<link rel="icon" href="\/favicon\.svg"/);
});
