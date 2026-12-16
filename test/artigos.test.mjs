import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readdirSync, statSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { construir, textoVisivel } from './ajuda.mjs';

// Artigos de teste ficam numa pasta temporária, nunca na pasta real do site.
function pastaComArtigos(artigos) {
  const pasta = mkdtempSync(join(tmpdir(), 'fs-artigos-'));
  for (const [nome, conteudo] of Object.entries(artigos)) writeFileSync(join(pasta, nome), conteudo);
  return pasta;
}

function todosOsHtml(saida) {
  const lista = [];
  const andar = (d) => {
    for (const n of readdirSync(d)) {
      const c = join(d, n);
      if (statSync(c).isDirectory()) andar(c);
      else if (n.endsWith('.html')) lista.push(c);
    }
  };
  andar(saida);
  return lista;
}

const menu = (html) => html.match(/<nav[^>]*aria-label="Seções"[\s\S]*?<\/nav>/)[0];

test('sem artigos, não há página nem item "Conteúdo"', () => {
  const site = construir({ ARTIGOS_DIR: pastaComArtigos({}) });
  assert.equal(site.existe('conteudo/index.html'), false);
  assert.doesNotMatch(textoVisivel(menu(site.ler('index.html'))), /Conteúdo/);
});

test('com artigos, aparecem a lista, a página e o item no menu; rascunho fica de fora', () => {
  const pasta = pastaComArtigos({
    'caixa-que-nao-sobra.md': `---
titulo: Por que o caixa não sobra
data: 2027-01-10
resumo: O prazo entre pagar e receber.
---

A empresa fatura mais, mas o dinheiro não aparece.
`,
    'mais-antigo.md': `---
titulo: Um artigo mais antigo
data: 2026-12-01
resumo: Resumo antigo.
---

Texto antigo.
`,
    'ainda-nao.md': `---
titulo: Rascunho secreto
data: 2027-02-01
resumo: Ainda não.
rascunho: true
---

Não publicar.
`,
  });
  const site = construir({ ARTIGOS_DIR: pasta });

  const lista = site.ler('conteudo/index.html');
  const t = textoVisivel(lista);
  assert.ok(t.indexOf('Por que o caixa não sobra') < t.indexOf('Um artigo mais antigo'), 'mais novo primeiro');
  assert.match(lista, /href="\/conteudo\/caixa-que-nao-sobra\/"/);

  const artigo = site.ler('conteudo/caixa-que-nao-sobra/index.html');
  assert.match(artigo, /<h1[^>]*>Por que o caixa não sobra<\/h1>/);
  assert.ok(textoVisivel(artigo).includes('A empresa fatura mais, mas o dinheiro não aparece.'));
  assert.match(artigo, /<title>Por que o caixa não sobra \| Fast Solutions<\/title>/);

  assert.match(menu(site.ler('index.html')), /href="\/conteudo\/"[^>]*>Conteúdo</);

  assert.equal(site.existe('conteudo/ainda-nao/index.html'), false);
  for (const arquivo of todosOsHtml(site.saida))
    assert.doesNotMatch(readFileSync(arquivo, 'utf8'), /Rascunho secreto/, arquivo);
});
