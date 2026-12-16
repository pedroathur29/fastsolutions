# Site da Fast Solutions

Site feito com [Astro](https://astro.build). Precisa do Node.js 22.23.4 ou mais novo.

## Ver o site no computador

```powershell
npm install
npm run dev
```

Abra http://localhost:4321.

## Trocar um texto ou número

| O que mudar | Onde |
|---|---|
| WhatsApp, frase do logo, mensagens prontas, menu | `src/data/site.ts` |
| Texto de cada seção da home | `src/components/secoes/` (um arquivo por seção) |
| Rodapé | `src/components/Rodape.astro` |
| Cores e espaçamentos | `src/styles/global.css` |

Trechos entre [colchetes] aparecem destacados em amarelo até serem preenchidos. Basta trocar o texto entre colchetes pelo dado real.

## Publicar um artigo

Crie um arquivo `.md` em `src/content/artigos/`. O nome do arquivo vira o endereço: `caixa-que-nao-sobra.md` fica em `/conteudo/caixa-que-nao-sobra/`.

```markdown
---
titulo: Por que o caixa não sobra
data: 2027-01-10
resumo: Uma frase que aparece na lista de artigos.
---

Texto do artigo. Use ## para subtítulos.
```

Para guardar sem publicar, acrescente `rascunho: true` no cabeçalho.

O item "Conteúdo" aparece no menu sozinho quando existir o primeiro artigo publicado.

## Logo

Os arquivos em `public/` (`logo.svg`, `logo-escuro.svg`, `favicon.svg`) são gerados a partir da fonte Montserrat por `npm run logo`.

## Conferir antes de publicar

```powershell
npm test
npm run build
```

O site pronto fica na pasta `dist/`.

## Falta antes de ir ao ar

- Preços, prazos, faixas de faturamento e demais trechos entre colchetes.
- Ferramentas de IA, local dos dados e cláusula de confidencialidade.
- CNPJ, endereço, e-mail, LinkedIn e política de privacidade.
- Frase definitiva do logo (hoje: "CFO sob demanda com IA", provisória).
- Domínio próprio.
- Liberar os buscadores: apagar a linha `noindex` em `src/layouts/Base.astro`.
