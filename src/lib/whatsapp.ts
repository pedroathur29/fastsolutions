import { site } from '../data/site.ts';

export function linkWhats(mensagem: string): string {
  return `https://wa.me/${site.numero}?text=${encodeURIComponent(mensagem)}`;
}
