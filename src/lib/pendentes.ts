export type Parte = { texto: string; pendente: boolean };

// Separa os trechos [entre colchetes], que são dados que o fundador ainda vai passar.
export function partesPendentes(texto: string): Parte[] {
  return texto
    .split(/(\[[^\]]+\])/)
    .filter((t) => t !== '')
    .map((t) => ({ texto: t, pendente: t.startsWith('[') && t.endsWith(']') }));
}
