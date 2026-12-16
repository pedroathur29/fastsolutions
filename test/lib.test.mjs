import { test } from 'node:test';
import assert from 'node:assert/strict';
import { linkWhats } from '../src/lib/whatsapp.ts';
import { partesPendentes } from '../src/lib/pendentes.ts';

test('monta o link com número e mensagem codificada', () => {
  const msg = 'Olá! Caixa & "bancos"';
  const url = new URL(linkWhats(msg));
  assert.equal(url.origin + url.pathname, 'https://wa.me/5519992926588');
  assert.equal(url.searchParams.get('text'), msg);
});

test('separa os trechos entre colchetes', () => {
  assert.deepEqual(partesPendentes('a partir de [preço] por mês'), [
    { texto: 'a partir de ', pendente: false },
    { texto: '[preço]', pendente: true },
    { texto: ' por mês', pendente: false },
  ]);
});

test('texto sem colchetes vira uma parte só', () => {
  assert.deepEqual(partesPendentes('sem nada'), [{ texto: 'sem nada', pendente: false }]);
});
