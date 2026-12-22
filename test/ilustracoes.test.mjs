import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { construir } from './ajuda.mjs';

let principal, amostra;
before(() => {
  const { ler } = construir();
  principal = ler('index.html');
  amostra = ler('amostra/index.html');
});

const ilustracoes = (html) =>
  [...html.matchAll(/<figure[^>]*class="ilustracao ilustracao--(\w+)[^>]*>/g)].map((m) => m[1]);

test('as duas páginas têm ilustrações', () => {
  assert.deepEqual(ilustracoes(principal).sort(), ['painel', 'setores']);
  assert.deepEqual(ilustracoes(amostra).sort(), ['painel', 'setores']);
});

test('cada desenho tem uma descrição para quem usa leitor de tela', () => {
  for (const html of [principal, amostra]) {
    for (const [f] of html.matchAll(/<figure[^>]*class="ilustracao [\s\S]*?<\/figure>/g)) {
      assert.match(f, /role="img"[^>]*aria-label="[^"]{20,}"/);
    }
  }
});

test('a página principal anima sinais, números e setores', () => {
  assert.match(principal, /<ul[^>]*class="sinais"[^>]*data-animar/);
  assert.match(principal, /<ul[^>]*class="custos"/);
  assert.match(principal, /<ul[^>]*class="numeros"[^>]*data-animar/);
  assert.match(principal, /data-contar="50"/);
});

test('os textos surgem ao rolar, sem ficar escondidos quando não há JavaScript', () => {
  for (const html of [principal, amostra]) {
    assert.match(html, /classList\.add\('surgir'\)/);
    assert.doesNotMatch(html, /class="[^"]*\bsurgir\b/);
  }
});

test('os quatro custos ocultos são cartões com ícone, sem moedas desenhadas', () => {
  const lista = principal.match(/<ul[^>]*class="custos"[\s\S]*?<\/ul>/)[0];
  assert.equal([...lista.matchAll(/<li[\s>]/g)].length, 4);
  assert.equal([...lista.matchAll(/<svg/g)].length, 4);
  for (const nome of ['Retrabalho', 'Multas e juros', 'Licenças sem uso', 'Decisões tarde']) assert.ok(lista.includes(nome), nome);
  assert.doesNotMatch(principal, /class="queda"|caminhao|fumaca/);
});

test('o site é menor e as animações são discretas', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
  assert.match(css, /html\s*\{[^}]*font-size:\s*93\.75%/);
  const pasta = new URL('../src/components/ilustracoes/', import.meta.url);
  for (const f of readdirSync(pasta).filter((n) => !['DesenhoPasso.astro', 'Aparelho.astro', 'MuralHoras.astro', 'Baloes.astro'].includes(n))) {
    const codigo = readFileSync(new URL(f, pasta), 'utf8');
    assert.doesNotMatch(codigo, /infinite/, `${f} tem animação sem fim`);
  }
});

test('os exemplos ficam recolhidos e há uma tela de demonstração só na parte de IA', () => {
  const r = principal.match(/<section[^>]*id="reestruturacao"[\s\S]*?<\/section>/)[0];
  assert.match(r, /<details[^>]*>\s*<summary[^>]*>Exemplo fictício de antes e depois/);
  const ia = principal.match(/<section[^>]*id="ia"[\s\S]*?<\/section>/)[0];
  assert.equal([...ia.matchAll(/<figure[^>]*class="demo[\s"]/g)].length, 1);
});

test('os títulos surgem com um movimento um pouco maior que o dos textos', async () => {
  const { readFileSync } = await import('node:fs');
  const css = readFileSync(new URL('../src/components/Movimento.astro', import.meta.url), 'utf8');
  const desloc = (re) => Number(css.match(re)[1]);
  const texto = desloc(/\.surgir \{[^}]*translate: 0 ([\d.]+)rem/);
  const titulo = desloc(/\.surgir--titulo \{[^}]*translate: 0 ([\d.]+)rem/);
  assert.ok(titulo > texto && titulo <= 1.5, `${titulo} x ${texto}`);
  for (const html of [principal, amostra]) assert.match(html, /surgir--titulo/);
});

test('"Como funciona mês a mês" vira uma faixa de 4 fases numeradas, com o texto todo', () => {
  const c = principal.match(/<section[^>]*id="cfo"[\s\S]*?<\/section>/)[0];
  const fases = c.match(/<ol[^>]*class="fases[\s"][\s\S]*?<\/ol>\s*<p class="contrato/)[0];
  assert.equal([...fases.matchAll(/<li class="fase[\s"]/g)].length, 4);
  assert.deepEqual([...fases.matchAll(/class="fase__num"[^>]*>(\d\d)</g)].map((m) => m[1]), ['01', '02', '03', '04']);
  for (const t of ['Entrada', 'Todo dia e toda semana: a IA trabalha, uma pessoa confere', 'Todo mês: fechar e decidir', 'Todo trimestre: revisar o rumo',
    'Calendário de fechamento e alçadas de pagamento definidos.', 'Revisão do orçamento, das metas']) assert.ok(fases.includes(t), t);
  assert.doesNotMatch(principal, /ilustracao--ritmo/);
});
