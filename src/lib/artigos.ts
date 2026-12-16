import { getCollection } from 'astro:content';

// Artigos publicados (sem rascunhos), do mais novo para o mais antigo.
export async function artigosPublicados() {
  const todos = await getCollection('artigos', ({ data }) => !data.rascunho);
  return todos.sort((a, b) => b.data.data.getTime() - a.data.data.getTime());
}

export const dataPorExtenso = (d: Date) =>
  d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
