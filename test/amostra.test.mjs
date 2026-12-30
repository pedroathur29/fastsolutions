import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { construir, textoVisivel } from './ajuda.mjs';

const internas = ['cfo-as-a-service/', 'ia-e-seguranca/', 'politica-de-privacidade/', 'como-medimos-a-economia/'];
let ler, pagina, principal;
before(() => {
  ({ ler } = construir());
  pagina = ler('amostra/index.html');
  principal = ler('index.html');
});
const main = (html) => html.match(/<main[\s\S]*<\/main>/)[0];
const camada = () => ['Imersao', 'ImersaoEstilo'].map((n) => readFileSync(new URL(`../src/components/${n}.astro`, import.meta.url), 'utf8')).join('');

const texto = (p) => textoVisivel(ler(`amostra/${p}index.html`));

test('a página fica na ordem pedida, sem as partes retiradas', () => {
  const ids = [...pagina.matchAll(/<section[^>]* id="([\w-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids, ['sinais', 'como-funciona', 'cfo', 'reestruturacao', 'ia', 'trajetoria', 'perguntas', 'contato']);
  assert.doesNotMatch(pagina, /figura--(passos|comparativo|escada|horas|numeros)|Ver mais 5 frases|Ver cada passo|É para você se/);
  assert.equal((texto('').match(/andar juntos/g) ?? []).length, 1);
});

// A lista fica em docs/, que não é publicada, para os termos não aparecerem no código público.
const lista = new URL('../docs/termos-retirados.txt', import.meta.url);
test('valores de economia e nomes retirados não aparecem em nenhuma página nem no código', { skip: !existsSync(lista) }, () => {
  const termos = readFileSync(lista, 'utf8').split(/\r?\n/).filter(Boolean);
  const paginas = ['', 'teste/', 'amostra/'].flatMap((v) => ['', ...(v ? internas : [])].map((p) => `${v}${p}index.html`))
    .filter((p) => p !== 'teste/como-medimos-a-economia/index.html').map((p) => [p, ler(p)]);
  const codigo = ['src', 'test', 'public'].flatMap((d) => {
    const raiz = new URL(`../${d}/`, import.meta.url);
    return readdirSync(raiz, { recursive: true }).filter((f) => /\.(astro|ts|mjs|js|css|svg|html|json|txt|xml)$/.test(f))
      .map((f) => [`${d}/${f}`, readFileSync(new URL(f.replaceAll('\\', '/'), raiz), 'utf8')]);
  });
  for (const [nome, conteudo] of [...paginas, ...codigo]) for (const termo of termos)
    assert.doesNotMatch(conteudo.replace(/&nbsp;|\u00a0/g, ' '), new RegExp(`(?<![\\d.,])${termo}`, 'i'), `${nome}: ${termo}`);
});

test('só restam colchetes na privacidade e na devolução dos dados', () => {
  const colchetes = (p) => texto(p).match(/\[[^\]]+\]/g) ?? [];
  for (const p of ['', 'cfo-as-a-service/', 'como-medimos-a-economia/']) assert.deepEqual(colchetes(p), [], p);
  assert.deepEqual(colchetes('ia-e-seguranca/'), ['[Procedimento de devolução e exclusão de dados no fim do contrato: a confirmar.]']);
  assert.equal(main(ler('amostra/politica-de-privacidade/index.html')), main(ler('teste/politica-de-privacidade/index.html')).replaceAll('/teste/', '/amostra/'));
});

test('preços e condições dos três níveis', () => {
  const t = texto('cfo-as-a-service/');
  for (const x of ['25 horas por mês', '40 horas por mês', '60 horas por mês', 'R$ 8.750 por mês', 'R$ 14.000 por mês', 'R$ 21.000 por mês',
    'Quinzenal', 'Semanal', '10º dia útil', 'prazo mínimo de 3 meses', 'aviso de 30 dias']) assert.ok(t.includes(x), x);
  assert.ok(texto('').includes('preço fixo de R$ 8.750 · 3 semanas'));
  assert.ok(texto('').includes('de R$ 5 milhões a R$ 100 milhões por ano'));
});

test('respostas das perguntas com até 50 palavras', () => {
  const bloco = pagina.match(/id="perguntas"[\s\S]*?<\/section>/)[0];
  const respostas = [...bloco.matchAll(/abre__corpo[^>]*>\s*<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => textoVisivel(m[1]));
  assert.equal(respostas.length, 9);
  for (const r of respostas) assert.ok(r.split(' ').length <= 50, `${r.split(' ').length}: ${r}`);
});

test('rodapé só com cidade, WhatsApp e avisos', () => {
  const r = textoVisivel(pagina.match(/<footer class="rodape"[\s\S]*<\/footer>/)[0]);
  assert.match(r, /Fast Solutions · Campinas, São Paulo Fale direto pelo WhatsApp/);
  assert.match(r, /não garante resultado financeiro/);
  assert.doesNotMatch(r, /CNPJ|Ltda|LinkedIn|e-mail/);
});

test('quem navega pela amostra não sai dela', () => {
  for (const p of ['', ...internas]) {
    const html = ler(`amostra/${p}index.html`);
    assert.doesNotMatch(html, /href="[^"]*\/teste\//, p);
    assert.match(html, /class="topo__logo" href="\/amostra\/"/);
    assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  }
});

test('só a amostra recebe a camada de movimento', () => {
  for (const p of ['', ...internas]) {
    assert.match(ler(`amostra/${p}index.html`), /data-imersao/);
  }
  assert.doesNotMatch(ler('teste/index.html'), /data-imersao/);
  assert.doesNotMatch(principal, /data-imersao|\/amostra\//);
});

test('o movimento respeita quem o desligou, não se repete e só usa cores da marca', () => {
  const c = camada();
  assert.match(c, /if \(parado\) return;/);
  assert.match(c, /@media \(prefers-reduced-motion: no-preference\)/);
  assert.doesNotMatch(c, /infinite|iterations|setInterval/);
  // As cores vêm das variáveis do site; os códigos só servem para reconhecer partes dos desenhos.
  assert.doesNotMatch(c.match(/<style[\s\S]*<\/style>/)[0].replace(/\[fill="[^"]*"\]/g, ''), /#[0-9a-f]{3,6}\b/i);
});

test('as animações ligadas à rolagem chegam inteiras ao navegador', () => {
  // No começo da página: no fim, a abertura pisca e a passagem entre páginas é recusada.
  assert.match(pagina.match(/<head>[\s\S]*<\/head>/)[0], /@view-transition/);
  assert.match(pagina, /animation-timeline: scroll\(root\)/);
  assert.match(pagina, /view-timeline-name: --secao/);
  assert.doesNotMatch(pagina, /animation:[^;}]*(scroll\(|view\()/);
});

test('o que acompanha a rolagem só move, sem redesenhar nem mudar tamanhos', () => {
  const quadros = Object.fromEntries([...camada().matchAll(/@keyframes ([\w-]+) (\{.*\})\n/g)].map((m) => [m[1], m[2]]));
  assert.ok(quadros.regua && quadros['abre-secao'] && quadros.recolhe);
  for (const q of Object.values(quadros)) assert.doesNotMatch(q, /clip-path|width|height|margin|--/);
});
