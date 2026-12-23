import { site } from '../data/site.ts';

// A amostra é a página de teste com movimento. Dentro dela, os links continuam nela.
export const AMOSTRA = '/amostra/';
export const inicioDe = (url: URL) => (`${url.pathname}/`.includes(AMOSTRA) ? AMOSTRA : site.inicioNovo);
