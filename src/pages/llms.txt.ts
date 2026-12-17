import type { APIRoute } from 'astro';
import { getAparencia, getDownloads, getPaginas, getTextos, type Texto } from '../lib/conteudo';

// Índice do site para assistentes de IA (formato https://llmstxt.org): o que é
// o site, onde está cada parte e como buscar. Só repete títulos e endereços que
// já estão nas páginas. Ver docs/agentes-no-site.md.

const limpo = (s: string) => s.replace(/[[\]]/g, '').replace(/\s+/g, ' ').trim();
const linha = (titulo: string, caminho: string, site: URL, nota = '') =>
  `- [${limpo(titulo)}](${new URL(caminho, site)})${nota ? `: ${limpo(nota)}` : ''}`;
const ano = (t: Texto) => (t.data ? String(t.data.getUTCFullYear()) : '');

export const GET: APIRoute = async ({ site, cookies, locals }) => {
  const base = site!;
  // No modo de edição o EmDash devolve também títulos de rascunhos: nada de cache compartilhado.
  const logado = Boolean(locals.user) || cookies.get('emdash-edit-mode')?.value === 'true';
  const [aparencia, paginas, noticias, verbetes, memoria, downloads] = await Promise.all([
    getAparencia(),
    getPaginas(),
    getTextos('noticias'),
    getTextos('verbetes'),
    getTextos('memoria'),
    getDownloads(),
  ]);

  const partes = [
    `# ${limpo(aparencia.nome)}`,
    '',
    `> ${limpo(aparencia.subtitulo).replace(/\.$/, '')}. Rede de pesquisa sobre a imprensa em língua estrangeira publicada no Brasil (séculos XVIII a XX): verbetes, notícias e a memória dos encontros.`,
    '',
    `- Busca no conteúdo publicado (página): ${new URL('/busca?q=TERMO', base)}`,
    `- Busca no conteúdo publicado (JSON): ${new URL('/_emdash/api/search?q=TERMO', base)}`,
    `- Mapa completo do site: ${new URL('/sitemap.xml', base)}`,
    '',
    '## Páginas',
    linha('Apresentação', '/', base),
    ...paginas.filter((p) => p.slug !== 'apresentacao').map((p) => linha(p.titulo, `/${encodeURIComponent(p.slug)}`, base, p.resumo)),
    '',
    '## Verbetes',
    linha('Todos os verbetes', '/verbetes', base),
    ...verbetes.map((t) => linha(t.titulo, t.url, base)),
    '',
    '## Memória',
    linha('Todos os registros dos encontros', '/memoria', base),
    ...memoria.map((t) => linha(t.titulo, t.url, base, ano(t))),
    '',
    '## Notícias',
    linha('Todas as notícias', '/noticias', base),
    ...noticias.map((t) => linha(t.titulo, t.url, base, ano(t))),
    '',
    '## Downloads',
    linha('Todos os downloads', '/downloads', base),
    ...downloads.filter((d) => d.arquivo).map((d) => linha(d.titulo, `/downloads/${encodeURIComponent(d.slug)}`, base)),
    '',
  ];

  return new Response(partes.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': logado ? 'private, no-store' : 'public, max-age=3600' },
  });
};
