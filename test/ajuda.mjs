import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const raiz = new URL('..', import.meta.url);

// Monta o site numa pasta temporária e devolve funções para ler o resultado.
// SITE_PRONTO: pasta com o site já montado, para rodar os arquivos de teste ao mesmo tempo (só vale sem opções).
export function construir(env = {}) {
  const pronto = Object.keys(env).length === 0 && process.env.SITE_PRONTO;
  const saida = pronto || mkdtempSync(join(tmpdir(), 'fs-site-'));
  if (!pronto)   execFileSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build', '--force'], {
    cwd: raiz,
    env: { ...process.env, ...env, SAIDA: saida, ASTRO_TELEMETRY_DISABLED: '1' },
    stdio: 'pipe',
  });
  return {
    saida,
    ler: (caminho) => readFileSync(join(saida, caminho), 'utf8'),
    existe: (caminho) => existsSync(join(saida, caminho)),
  };
}

// Texto do corpo sem as tags e sem inserir espaços: mostra palavras que o navegador exibiria coladas.
export function textoCru(html) {
  const corpo = html.match(/<body[\s\S]*<\/body>/)?.[0] ?? html;
  // Botões ficam em linha própria; o resto (destaques, negrito, links no texto) fica na mesma linha.
  const emLinha = /<\/?(mark|strong|em|span|q|abbr|code)\b[^>]*>|<a\b(?![^>]*class="botao)[^>]*>|<\/a>/g;
  return textoVisivel(corpo.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(emLinha, ''));
}

// Texto que a pessoa lê na tela, sem tags e com entidades comuns resolvidas.
export function textoVisivel(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}
