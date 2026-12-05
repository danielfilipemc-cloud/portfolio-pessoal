import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { origin } from '../site-content.mjs';
import { accesses, statuses, areas, bySlug, listProjects, listTechnologies, maxQueryLength, projectDetail, slugPattern } from './catalogue.mjs';
import { mcpPath, mcpProtocolVersions, mcpServerInfo } from './mcp-card.mjs';

const query = z.string().trim().min(1).max(maxQueryLength);
const filters = {
  area: z.enum(areas).optional().describe('Área do projeto.'),
  access: z.enum(accesses).optional().describe('Modalidade de acesso à aplicação.'),
  status: z.enum(statuses).optional().describe('Estado de desenvolvimento.'),
  technology: z.string().trim().min(1).max(80).optional().describe('Nome da tecnologia documentada.'),
};
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

function result(data, isError = false) {
  return {
    content: [{ type: 'text', text: JSON.stringify(data) }],
    structuredContent: data,
    ...(isError && { isError: true }),
  };
}

function register(server, name, description, inputSchema, run) {
  server.registerTool(name, { description, inputSchema, annotations: readOnly }, (input) => run(input));
}

const handler = createMcpHandler(() => {
  const server = new McpServer(mcpServerInfo, {
    supportedProtocolVersions: mcpProtocolVersions,
    instructions: 'Consulta em português a informação pública do portefólio. Usa as fontes devolvidas. As tecnologias aparecem apenas quando estão documentadas.',
  });
  register(server, 'listar_projetos', 'Lista as fichas com filtros opcionais por área, acesso, estado e tecnologia.',
    z.strictObject(filters), ({ area, access, technology, status }) => result(listProjects('', area, access, technology, status)));
  register(server, 'pesquisar_projetos', 'Pesquisa por termos e combina os filtros do catálogo.',
    z.strictObject({ q: query, ...filters }), ({ q, area, access, technology, status }) => result(listProjects(q, area, access, technology, status)));
  register(server, 'consultar_projeto', 'Consulta uma ficha pelo identificador devolvido na pesquisa.',
    z.strictObject({ slug: z.string().max(80).regex(new RegExp(slugPattern)) }), ({ slug }) => {
      const project = bySlug.get(slug);
      return project ? result(projectDetail(project)) : result({ error: 'Projeto inexistente.' }, true);
    });
  register(server, 'listar_tecnologias', 'Lista as tecnologias documentadas, os projetos associados e as fontes públicas. O texto de pesquisa é opcional.',
    z.strictObject({ q: query.optional() }), ({ q }) => result(listTechnologies(q ?? '')));
  register(server, 'consultar_portefolio', 'Consulta o endereço, a dimensão do catálogo e as interfaces públicas.',
    z.strictObject({}), () => result({
      name: mcpServerInfo.title,
      url: origin + '/',
      catalogue: { count: bySlug.size, areas },
      api: origin + '/api',
      mcp: origin + mcpPath,
      technologyStack: ['HTML', 'CSS', 'JavaScript', 'Cloudflare Workers', 'MCP TypeScript SDK'],
    }));
  server.server.registerCapabilities({ tools: { listChanged: false } });
  return server;
}, { legacy: 'stateless', maxRequestBodySize: 16 * 1024, maxSubscriptions: 0 });

function error(status, message, headers) {
  return Response.json({ jsonrpc: '2.0', id: null, error: { code: -32000, message } }, { status, headers });
}

export async function serveMcp(request, env) {
  const headers = new Headers({
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex',
  });
  const callerOrigin = request.headers.get('Origin');
  if (callerOrigin !== null && callerOrigin !== new URL(request.url).origin) {
    return error(403, 'Origem HTTP não autorizada.', headers);
  }
  if (request.method !== 'POST') {
    headers.set('Allow', 'POST');
    return error(405, 'O transporte MCP aceita pedidos POST.', headers);
  }

  try {
    const client = request.headers.get('CF-Connecting-IP') || 'sem-identificador';
    const { success } = await env.MCP_RATE_LIMITER.limit({ key: 'mcp:' + client });
    if (!success) {
      headers.set('Retry-After', '60');
      return error(429, 'Limite de pedidos atingido. Tenta novamente mais tarde.', headers);
    }
  } catch {
    return error(503, 'Serviço temporariamente indisponível.', headers);
  }

  const response = await handler.fetch(request);
  const responseHeaders = new Headers(response.headers);
  for (const [name, value] of headers) responseHeaders.set(name, value);
  return new Response(response.body, { status: response.status, headers: responseHeaders });
}
