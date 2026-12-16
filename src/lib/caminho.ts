// Endereço interno do site. No GitHub Pages o site fica numa subpasta (/fastsolutions/).
export const caminho = (p: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + p;
