import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { construir, textoVisivel } from './ajuda.mjs';

let principal, amostra;
before(() => {
  const { ler } = construir();
  principal = ler('index.html');
  amostra = ler('amostra/index.html');
});

const main = (html) => html.match(/<main[\s\S]*<\/main>/)[0].replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
const secao = (html, id) => main(html).match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`))?.[0] ?? '';
const conta = (texto, re) => [...texto.matchAll(re)].length;
const ids = (html) => [...main(html).matchAll(/<section[^>]*\sid="([\w-]+)"/g)].map((m) => m[1]);

test('a amostra tem as mesmas seções da principal, na mesma ordem', () => {
  assert.ok(ids(principal).length >= 9);
  assert.deepEqual(ids(amostra), ids(principal));
});

test('todo o texto da principal também está na amostra', () => {
  // Ficam de fora as telas e gráficos, que a amostra desenha de outro jeito.
  const corpo = main(principal).replace(/<figure[\s\S]*?<\/figure>/g, '').replace(/<div class="barras"[\s\S]*?(?=<p\b|<\/div>\s*<\/div>\s*<\/section>)/, '');
  const tudo = textoVisivel(main(amostra));
  const blocos = [...corpo.matchAll(/<(h1|h2|h3|h4|p|li|dt|dd|th|td|summary|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/g)]
    .map((m) => textoVisivel(m[2]))
    .filter((t) => t.length > 3 && !/^Falar no WhatsApp/.test(t));
  assert.ok(blocos.length > 100);
  assert.deepEqual(blocos.filter((t) => !tudo.includes(t)), []);
});

test('os balões das 9 frases abrem o WhatsApp, cada um com a sua mensagem', () => {
  const s = secao(amostra, 'sinais');
  assert.match(s, /class="fileira"/);
  const textos = [...s.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map((m) =>
    new URL(m[1].replaceAll('&amp;', '&')).searchParams.get('text'));
  assert.equal(new Set(textos).size, 9);
});

test('os desenhos da amostra continuam: passos, horas e aprovação', () => {
  assert.equal(conta(secao(amostra, 'como-funciona'), /class="quadro /g), 3);
  const h = secao(amostra, 'reestruturacao');
  assert.equal(conta(h, /class="hora[\s"]/g), 174);
  assert.equal(conta(h, /class="hora hora--liberada[\s"]/g), 127);
  assert.match(secao(amostra, 'ia'), /class="aparelho[\s"]/);
  assert.equal(conta(principal, /class="(quadro|hora|aparelho)[\s"]/g), 0);
});

test('o menu da amostra fica na própria amostra', () => {
  const topo = amostra.match(/<header[\s\S]*?<\/header>/)[0];
  assert.match(topo, /href="\/amostra\/#cfo"/);
  assert.doesNotMatch(topo, /href="\/#/);
});

test('nenhum colchete aparece sem destaque', () => {
  const corpo = main(amostra).replace(/<mark class="pendente[^"]*"[^>]*>[\s\S]*?<\/mark>/g, '').replace(/<[^>]*>/g, '');
  assert.doesNotMatch(corpo, /\[/);
});
