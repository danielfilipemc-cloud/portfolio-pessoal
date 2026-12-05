# Portefólio pessoal de Daniel Coelho

Site estático em português europeu. A pasta `public/` é publicada pelo Cloudflare Workers através da branch `main`.

## Atualizar o catálogo

1. Editar `projects.mjs` com as funcionalidades, o acesso e o estado de desenvolvimento que é possível documentar. `status` é independente de `access`: desenvolvimento ativo, pausa, funcional, concluído (manutenção), conceptual ou por confirmar. Rever os estados quando houver mudanças reais; não inferir atividade atual só por existir uma ficha.
2. Colocar imagens autorizadas em `public/assets/`. Identificar na legenda a origem da captura e a presença de dados de demonstração.
3. Executar `node scripts/build.mjs` para atualizar as páginas estáticas e o sitemap.
4. Executar `node scripts/build.mjs --check` e validar as páginas alteradas em computador e telemóvel.

O gerador usa apenas o Node.js. O catálogo e as fichas ficam disponíveis sem JavaScript e sem dependências externas.

## Interfaces para agentes

- As páginas canónicas servem HTML por omissão e Markdown mediante `Accept: text/markdown`. A configuração de cache distingue os formatos com `Vary: Accept`.
- `/api` documenta a API pública de leitura. `/api/projects` lista e pesquisa a informação publicada em `projects.mjs`, e `/api/projects/{slug}` devolve uma ficha.
- `/.well-known/api-catalog` descreve a API e liga à especificação OpenAPI. O índice de skills e o manifesto ARD são gerados no mesmo ciclo que as páginas. O manifesto está disponível em `/.well-known/ard.json` e no endereço de compatibilidade `/.well-known/ai-catalog.json`.
- A página inicial expõe as operações WebMCP nos navegadores que disponibilizam a API. A política de uso por agentes está em `robots.txt`.

### MCP remoto

Liga um cliente Streamable HTTP a `https://dfcoelho.com/mcp`. O SDK oficial serve a revisão 2026-07-28 com `server/discover` e clientes anteriores com `initialize`. As cinco ferramentas consultam a mesma fonte da API pública. As tecnologias documentadas incluem uma ligação à fonte pública.

O Server Card está em `/mcp/server-card` e também em `/.well-known/mcp/server-card.json` no formato de compatibilidade do auditor. O manifesto ARD liga ao card atual. O endpoint limita cada IP a cerca de 30 pedidos por minuto em cada localização Cloudflare, devolve 429 com `Retry-After` e aceita corpos até 16 KiB. Quando há um cabeçalho `Origin`, apenas a origem do próprio site é aceite. A integração usa um único Worker e dispensa autenticação, armazenamento e chamadas a modelos.

O Server Card atual segue o esquema da extensão MCP. À data do teste, o URL canónico do campo `$schema` devolvia 404. A validação foi feita com o [schema.json publicado pela extensão oficial](https://github.com/modelcontextprotocol/ext-server-card/blob/main/schema.json).

### Método de validação reutilizável

1. Guardar a auditoria oficial inicial e o commit em produção.
2. Reutilizar os dados públicos na interface para agentes, validar os esquemas e verificar os limites do plano existente.
3. Executar `npm ci`, `npm run check` e `npm test`. Os testes cobrem o contrato HTTP e o SDK MCP oficial, incluindo descoberta e chamadas inválidas.
4. Repetir `npm test` com `PORTFOLIO_TEST_URL` apontado primeiro ao Wrangler local e depois ao site publicado. Confirmar também o HTML, as interações e o WebMCP no navegador.
5. Repetir o Is It Agent Ready no mesmo perfil e guardar a captura e o JSON. Em `workers.dev`, DNS-AID assinado depende da autoridade sobre a zona. Os resolvers verificaram ausência de DS e de validação DNSSEC para os registos de descoberta. Uma zona com DNS administrável permite tratar esse requisito.

## Publicação e reversão

A atualização de `main` aciona a publicação existente. As fichas usam URLs sem extensão. O Cloudflare trata os endereços históricos com `.html` e responde com a página 404 para caminhos desconhecidos.

Para reverter uma versão, usar `git revert <commit-da-versão>` e enviar a reversão para `main`. Se a versão tiver vários commits, reverter do mais recente para o mais antigo. A versão imediatamente anterior ao MCP remoto é `2d7365a3346c1b1ddef92fd8219b25b97d3b3059`.
