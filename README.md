# Portefólio pessoal de Daniel Coelho

Site estático em português europeu. A pasta `public/` é publicada pelo Cloudflare Workers através da branch `main`.

## Atualizar o catálogo

1. Editar `projects.mjs` com as funcionalidades e o acesso que é possível documentar.
2. Colocar imagens autorizadas em `public/assets/`. Identificar na legenda a origem da captura e a presença de dados de demonstração.
3. Executar `node scripts/build.mjs` para atualizar as páginas estáticas e o sitemap.
4. Executar `node scripts/build.mjs --check` e validar as páginas alteradas em computador e telemóvel.

O gerador usa apenas o Node.js. O catálogo e as fichas ficam disponíveis sem JavaScript e sem dependências externas.

## Publicação e reversão

A atualização de `main` aciona a publicação existente. As fichas usam URLs sem extensão. O Cloudflare trata os endereços históricos com `.html` e responde com a página 404 para caminhos desconhecidos.

Para reverter uma versão, criar um commit inverso com `git revert <commit-da-versão>` e enviá-lo para `main`. A versão publicada antes desta revisão está no commit `284ea864febc4edd64d55aa2cc8705b1560b9607`.
