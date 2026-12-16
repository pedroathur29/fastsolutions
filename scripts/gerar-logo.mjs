// Gera o logo em SVG a partir da fonte Montserrat, com as medidas tiradas do PNG original.
// Rodar com: npm run logo
import opentype from 'opentype.js';
import { readFileSync, writeFileSync } from 'node:fs';

const MARINHO = '#0F1E36';
const BRANCO = '#FFFFFF';
const pasta = 'node_modules/@fontsource/montserrat/files/';
const carregar = (peso) => {
  const b = readFileSync(`${pasta}montserrat-latin-${peso}-normal.woff`);
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const fina = carregar(300);
const negrito = carregar(700);

// Escreve `texto` com a altura das maiúsculas `altura`, ocupando de x0 a x1, com a linha de base em `base`.
function palavra(fonte, texto, x0, x1, base, altura) {
  const tamanho = (altura / fonte.tables.os2.sCapHeight) * fonte.unitsPerEm;
  const montar = (espaco) => {
    let x = 0;
    const caminhos = [];
    for (const g of fonte.stringToGlyphs(texto)) {
      caminhos.push(g.getPath(x, 0, tamanho));
      x += (g.advanceWidth / fonte.unitsPerEm) * tamanho + espaco;
    }
    const caixas = caminhos.map((c) => c.getBoundingBox());
    return { caminhos, inicio: caixas[0].x1, fim: caixas.at(-1).x2 };
  };
  const natural = montar(0);
  const espaco = texto.length > 1 ? (x1 - x0 - (natural.fim - natural.inicio)) / (texto.length - 1) : 0;
  const final = montar(espaco);
  const dx = x0 - final.inicio;
  return final.caminhos
    .map((c) => {
      c.commands.forEach((cmd) => {
        for (const k of ['x', 'x1', 'x2']) if (k in cmd) cmd[k] += dx;
        for (const k of ['y', 'y1', 'y2']) if (k in cmd) cmd[k] += base;
      });
      return c.toPathData(1);
    })
    .join('');
}

function logo(escuro) {
  const caixa = escuro ? BRANCO : MARINHO;
  const fast = escuro ? MARINHO : BRANCO;
  const solutions = escuro ? BRANCO : MARINHO;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2262 320" role="img" aria-label="Fast Solutions">
<rect x="0" y="0" width="723" height="320" fill="${caixa}"/>
<rect x="723" y="0" width="1539" height="14" fill="${solutions}"/>
<rect x="723" y="306" width="1539" height="14" fill="${solutions}"/>
<path fill="${fast}" d="${palavra(fina, 'FAST', 86, 661, 250, 168)}"/>
<path fill="${solutions}" d="${palavra(negrito, 'SOLUTIONS', 787, 2251, 250, 168)}"/>
</svg>
`;
}

const icone = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" role="img" aria-label="FS">
<rect width="1024" height="1024" rx="120" fill="${MARINHO}"/>
<rect x="522" y="252" width="281" height="24" fill="${BRANCO}"/>
<rect x="522" y="748" width="281" height="24" fill="${BRANCO}"/>
<path fill="${BRANCO}" d="${palavra(fina, 'F', 275, 480, 670, 308)}"/>
<path fill="${BRANCO}" d="${palavra(negrito, 'S', 535, 791, 670, 308)}"/>
</svg>
`;

writeFileSync('public/logo.svg', logo(false));
writeFileSync('public/logo-escuro.svg', logo(true));
writeFileSync('public/favicon.svg', icone);
console.log('logo.svg, logo-escuro.svg e favicon.svg gerados em public/');
