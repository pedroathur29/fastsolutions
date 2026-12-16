import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { construir, textoVisivel } from './ajuda.mjs';

let html, texto;
before(() => {
  html = construir().ler('index.html');
  texto = textoVisivel(html);
});

const secao = (id) => html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`))?.[0] ?? '';

test('as seções 4 a 11 aparecem na ordem, com as âncoras do menu', () => {
  const titulos = [
    'Liderança financeira sênior, por mês, na dedicação que a sua empresa precisa',
    'Menos trabalho manual, menos erro, menos licença paga à toa. Com a economia medida em reais.',
    'A IA concilia, confere e alerta. Uma pessoa aprova. Todo número tem fonte.',
    'O que o sócio-fundador já entregou como executivo',
    'Quem conduz',
    'É para você se',
    'Perguntas frequentes',
    'Sua empresa precisa de um CFO? Comece por uma conversa.',
  ];
  let anterior = -1;
  for (const t of titulos) {
    const i = texto.indexOf(t);
    assert.ok(i > anterior, `fora de ordem ou ausente: ${t}`);
    anterior = i;
  }
  for (const id of ['cfo', 'reestruturacao', 'ia', 'trajetoria', 'perguntas', 'contato'])
    assert.match(html, new RegExp(`<section[^>]*id="${id}"`), id);
});

test('o exemplo fictício vem com aviso antes da tabela', () => {
  const t = textoVisivel(secao('reestruturacao'));
  const aviso = t.indexOf('Exemplo fictício. Empresa e números inventados');
  const tabela = t.indexOf('Conciliação bancária 60 h por mês');
  assert.ok(aviso > 0 && aviso < tabela);
  assert.ok(t.includes('Economia mensal líquida: R$ 8.150'));
});

test('a tabela "IA faz / pessoa faz" tem 7 linhas', () => {
  const tabela = secao('ia').match(/<table[\s\S]*?<\/table>/)[0];
  assert.equal(tabela.match(/<tbody[^>]*>[\s\S]*<\/tbody>/)[0].match(/<tr/g).length, 7);
});

test('há 8 perguntas frequentes que abrem ao tocar', () => {
  assert.equal(secao('perguntas').match(/<details/g).length, 8);
});

test('três níveis de dedicação com preço pendente', () => {
  const t = textoVisivel(secao('cfo'));
  for (const n of ['Base', 'Gestão', 'Direção']) assert.ok(t.includes(n), n);
  assert.equal((secao('cfo').match(/<mark class="pendente">\[preço\]<\/mark>/g) ?? []).length, 3);
});

test('chamada final abre o WhatsApp com a mensagem da seção 11', () => {
  const link = secao('contato').match(/href="(https:\/\/wa\.me\/[^"]+)"/)[1].replaceAll('&amp;', '&');
  assert.equal(
    new URL(link).searchParams.get('text'),
    'Olá! Vim pelo site da Fast Solutions e quero conversar sobre CFO as a Service e redução de custos com IA na minha empresa.',
  );
});

test('o que ficou para depois ou é interno não aparece', () => {
  assert.doesNotMatch(html, /<form/);
  for (const proibido of [
    'Prefere deixar seus dados?',
    'Agendar conversa',
    'Foto do sócio',
    'Telas de demonstração',
    'Casos de clientes',
    'Descritor sob o logo',
    'Quem somos',
    'Versão curta',
    'Versão completa',
  ]) assert.ok(!texto.includes(proibido), proibido);
});

test('números da trajetória vêm com o aviso de que não são de clientes', () => {
  const t = textoVisivel(secao('trajetoria'));
  const aviso = t.indexOf('Não são resultados de clientes da Fast Solutions nem promessa para a sua empresa');
  assert.ok(aviso > 0 && aviso < t.indexOf('Mais de R$ 50 milhões'));
});

test('dados de confidencialidade e ferramentas ficam destacados como pendentes', () => {
  assert.match(secao('ia'), /<mark class="pendente">\[Texto da cláusula: a confirmar\.\]<\/mark>/);
});
