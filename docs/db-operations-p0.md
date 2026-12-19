# Machado Advogados — redução de operações PostgreSQL (P0)

## Escopo seguro

- Home consulta apenas banner, menu e depoimentos (antes cinco grupos); contato consulta menu e FAQ (antes cinco); atuação, sobre e blog consultam somente menu (antes cinco).
- O menu usa uma única consulta com ordenação determinística por ID. As páginas principais e os detalhes do blog usam o cliente Prisma existente e não desconectam a cada request.
- A resposta bem-sucedida das páginas públicas e do resumo público de blog é cacheável no CDN por 60 s. Erros e artigos inexistentes/privados não são cacheados; falhas reais de banco no artigo propagam erro de servidor em vez de parecer 404.
- Footer e Artigos utilizam a nova API GET /api/public/blog-summary, que seleciona exclusivamente artigos publicados, metadados e no máximo uma imagem por post. A escolha da imagem e desempate de ordem são determinísticos. Requisições paralelas para o mesmo resumo são deduplicadas no cliente. Não há cache persistente no cliente; a API CRUD original e seu uso administrativo não foram alterados.
- Edição, publicação e despublicação podem levar até 60 segundos para refletir nos caches públicos; o conteúdo completo do artigo permanece na rota de detalhe.
- Sem migração, exclusão de registros, mudança de schema ou teste de escrita em produção. Rotas legadas de coleções e backup fora do escopo.

## Gate
Node 24: node --test tests/db-operations.test.mjs. Build Vercel e smoke de preview: home, atuação, contato, sobre, blog, artigo, 404; verificar resumo público, equivalência com artigos publicados da API original, resposta sem conteúdo completo, cache MISS/HIT. Não fazer mutações em banco compartilhado com produção. Comparar contagem de operações antes/depois em janelas equivalentes.

## Baseline
Amostra de 19/12: 899 operações. GET da API completa: 18 posts publicados, todos com slug, 105947 caracteres. A quantidade de operações de banco não deve ser inferida apenas pelo tamanho do HTTP.
