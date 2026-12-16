import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { construir, textoVisivel } from './ajuda.mjs';

let html, texto;
before(() => {
  html = construir().ler('index.html');
  texto = textoVisivel(html);
});

const mensagensDosLinks = (trecho) =>
  [...trecho.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map((m) =>
    new URL(m[1].replaceAll('&amp;', '&')).searchParams.get('text'),
  );

test('um único h1, com o título da seção 1', () => {
  const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)];
  assert.equal(h1s.length, 1);
  assert.equal(textoVisivel(h1s[0][1]), 'Um CFO para a sua empresa, com IA para reduzir custos.');
});

test('topo traz os 4 selos e o aviso do asterisco', () => {
  for (const selo of [
    'Executivo de finanças com mais de 20 anos',
    'Mais de R$ 3 milhões por ano de economia com renegociação de contratos*',
    'Ferramentas de finanças construídas com IA*',
    'A IA confere e alerta. Uma pessoa aprova.',
  ]) assert.ok(texto.includes(selo), selo);
  assert.ok(texto.includes('*Na trajetória do sócio-fundador, nas empresas em que atuou. Não são resultados de clientes da Fast Solutions.'));
});

test('"Ver como funciona" leva à oferta em 3 passos', () => {
  assert.match(html, /<a[^>]*href="#como-funciona"[^>]*>\s*Ver como funciona/);
  assert.match(html, /<section[^>]*id="como-funciona"/);
});

test('cada um dos 9 sinais abre o WhatsApp com a sua mensagem', () => {
  const sinais = html.match(/<section[^>]*id="sinais"[\s\S]*?<\/section>/)[0];
  const msgs = mensagensDosLinks(sinais);
  const esperadas = [
    'Olá! Faturo mais, mas o caixa não acompanha. Quero entender para onde vai o dinheiro.',
    'Olá! Quero saber todo dia quanto tenho em caixa e o que vence.',
    'Olá! Quero saber o resultado da empresa todo mês, sem esperar o balanço.',
    'Olá! Minha equipe digita a mesma coisa em vários sistemas. Quero saber quanto isso custa.',
    'Olá! Meu custo administrativo cresceu com o volume. Quero ver o que dá para automatizar.',
    'Olá! Quero organizar a cobrança e reduzir os atrasos.',
    'Olá! Quero controlar as renovações de contratos e renegociar com fornecedores.',
    'Olá! Quero entender como funciona o CFO as a Service para a minha empresa.',
    'Olá! Quero usar IA na empresa com segurança. Por onde começo?',
  ];
  assert.deepEqual(msgs, esperadas);
});

test('dados que faltam ficam destacados', () => {
  assert.match(html, /<mark class="pendente">\[duração da conversa\]<\/mark>/);
  assert.match(html, /<mark class="pendente">\[preço do diagnóstico\]<\/mark>/);
  assert.match(html, /<mark class="pendente">\[preço mensal do CFO as a Service\]<\/mark>/);
});

test('notas internas do texto não aparecem', () => {
  assert.ok(!texto.includes('H1 alternativo'));
  assert.ok(!texto.includes('Sua empresa precisa de um CFO. E de uma operação'));
});

test('a oferta tem os três passos na ordem e o botão do diagnóstico', () => {
  const oferta = html.match(/<section[^>]*id="como-funciona"[\s\S]*?<\/section>/)[0];
  const t = textoVisivel(oferta);
  const i1 = t.indexOf('Diagnóstico de custos e processos');
  const i2 = t.indexOf('Passo 2');
  const i3 = t.indexOf('Reestruturação de processos e sistemas com IA');
  assert.ok(i1 > 0 && i1 < i2 && i2 < i3, 'ordem dos passos');
  assert.ok(t.includes('Por que um CFO que também reestrutura'));
  assert.ok(mensagensDosLinks(oferta).includes('Olá! Quero saber como funciona o diagnóstico de custos e processos da Fast Solutions.'));
});
