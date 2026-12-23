// Prepara um desenho do pacote de imagens para entrar direto na página.
// Tira o que buscaria fontes na internet (a página já tem as fontes) e deixa os
// identificadores internos únicos, para um desenho não interferir no outro.
export function prepararPeca(svg: string, nome: string, recorte?: string): string {
  let s = svg
    .replace(/^\uFEFF?\s*(<\?xml[^>]*\?>)?\s*/, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<title>[\s\S]*?<\/title>/g, '')
    .replace(/\bid="([^"]+)"/g, `id="${nome}-$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${nome}-$1)`)
    .replace(/(href=")#/g, `$1#${nome}-`)
    // Textos vizinhos não ficam colados quando alguém copia ou usa leitor de tela.
    .replace(/<\/(text|tspan)>(?=<)/g, '</$1>\n');
  s = s.replace(/^<svg[^>]*>/, (abre) => {
    const limpo = abre.replace(/\s(width|height)="[^"]*"/g, '');
    return recorte ? limpo.replace(/viewBox="[^"]*"/, `viewBox="${recorte}"`) : limpo;
  });
  return s.trim();
}
