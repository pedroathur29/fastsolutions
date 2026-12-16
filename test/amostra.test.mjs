import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { construir, textoVisivel } from './ajuda.mjs';

let html;
before(() => {
  html = construir().ler('amostra/index.html');
});

const secao = (id) => html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`))?.[0] ?? '';
const conta = (texto, re) => [...texto.matchAll(re)].length;

test('a amostra tem uma cena por assunto', () => {
  for (const id of ['sinais', 'passos', 'horas', 'aprovacao', 'numeros', 'conversa']) {
    assert.ok(secao(id), `falta a cena ${id}`);
  }
  assert.doesNotMatch(html, /Fim da amostra/);
});

test('as 9 frases dos sinais abrem o WhatsApp, cada uma com a sua mensagem', () => {
  const textos = [...secao('sinais').matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map((m) =>
    new URL(m[1].replaceAll('&amp;', '&')).searchParams.get('text'));
  assert.equal(textos.length, 9);
  assert.equal(new Set(textos).size, 9);
});

test('o exemplo das horas: 174 quadrados, 127 liberados, com aviso de fictício', () => {
  const h = secao('horas');
  assert.equal(conta(h, /class="hora[\s"]/g), 174);
  assert.equal(conta(h, /class="hora hora--liberada[\s"]/g), 127);
  const t = textoVisivel(h);
  for (const trecho of ['Exemplo fictício.', 'R$ 6.350', 'R$ 8.150']) assert.ok(t.includes(trecho), trecho);
});

test('a demonstração de aprovação diz que os dados são fictícios', () => {
  assert.ok(textoVisivel(secao('aprovacao')).includes('Dados fictícios'));
});

test('o aviso da trajetória vem antes dos números', () => {
  const t = textoVisivel(secao('numeros'));
  const aviso = t.indexOf('Não são resultados de clientes');
  assert.ok(aviso >= 0 && aviso < t.indexOf('R$ 50 milhões'));
});

test('nenhum colchete aparece sem destaque', () => {
  const corpo = html.match(/<main[\s\S]*<\/main>/)[0]
    .replace(/<mark class="pendente[^"]*"[^>]*>[\s\S]*?<\/mark>/g, '')
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]*>/g, '');
  assert.doesNotMatch(corpo, /\[/);
});

test('cada assunto leva ao texto completo', () => {
  for (const ancora of ['como-funciona', 'reestruturacao', 'ia', 'trajetoria', 'perguntas']) {
    assert.ok(html.includes(`href="/#${ancora}"`), ancora);
  }
});
