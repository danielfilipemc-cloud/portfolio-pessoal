# Portefólio pessoal de Daniel Coelho

Site estático em português europeu. A pasta `public/` é publicada pelo Cloudflare Workers através da branch `main`.

## Atualizar o catálogo

1. Editar `projects.mjs` com as funcionalidades e o acesso que é possível documentar.
2. Colocar imagens autorizadas em `public/assets/`. Identificar na legenda a origem da captura e a presença de dados de demonstração.
3. Executar `node scripts/build.mjs` para atualizar as páginas estáticas e o sitemap.
4. Executar `node scripts/build.mjs --check` e validar as páginas alteradas em computador e telemóvel.

O gerador usa apenas o Node.js. O catálogo e as fichas ficam disponíveis sem JavaScript e sem dependências externas.

## Interfaces para agentes

- As páginas canónicas servem HTML por omissão e Markdown mediante `Accept: text/markdown`. A configuração de cache distingue os formatos com `Vary: Accept`.
- `/api` documenta a API pública de leitura. `/api/projects` lista e pesquisa a informação publicada em `projects.mjs`, e `/api/projects/{slug}` devolve uma ficha.
- `/.well-known/api-catalog` descreve a API e liga à especificação OpenAPI. O índice de skills e o manifesto ARD são gerados no mesmo ciclo que as páginas. O manifesto está disponível em `/.well-known/ard.json` e no endereço de compatibilidade `/.well-known/ai-catalog.json`.
- A página inicial expõe as operações WebMCP nos navegadores que disponibilizam a API. A política de uso por agentes está em `robots.txt`.

Executar `node --test test/agent-readiness.test.mjs` para verificar as representações, os filtros, os cabeçalhos, o controlo de métodos e os digests das skills. Definir `PORTFOLIO_TEST_URL` permite repetir os testes contra um Worker local ou publicado.

## Publicação e reversão

A atualização de `main` aciona a publicação existente. As fichas usam URLs sem extensão. O Cloudflare trata os endereços históricos com `.html` e responde com a página 404 para caminhos desconhecidos.

Para reverter uma versão, usar `git revert <commit-da-versão>` e enviar a reversão para `main`. Se a versão tiver vários commits, reverter do mais recente para o mais antigo. A versão antes da integração para agentes está no commit `4a1445d982dba0da6993bdceb75c7510b36d1994`.
