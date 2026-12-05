import { ardPath, ardType, legacyArdPath, origin } from '../site-content.mjs';
import { accesses, statuses, areas, bySlug, listProjects, maxQueryLength, projectDetail } from './catalogue.mjs';
import { homeMarkdown, projectMarkdown } from './markdown.mjs';
import { openApi, openapiType } from './openapi.mjs';
import { mcpCard, mcpCardPath, mcpCardType, mcpPath, wellKnownMcpCard, wellKnownMcpCardPath } from './mcp-card.mjs';
import { serveMcp } from './mcp.mjs';

const cache = 'public, max-age=0, must-revalidate';
const allowedMethods = 'GET, HEAD, OPTIONS';
const catalogueLinks = [
  '</.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"',
  `</api/openapi.json>; rel="service-desc"; type="${openapiType}"`,
  '</api>; rel="service-doc"; type="text/html"',
].join(', ');
const discoveryTypes = new Map([
  ['/.well-known/api-catalog', 'application/linkset+json'],
  ['/.well-known/agent-skills/index.json', 'application/json'],
  [ardPath, ardType],
  [legacyArdPath, ardType],
]);

export function prefersMarkdown(accept) {
  let html;
  let markdown;
  const htmlTypes = ['*/*', 'text/*', 'text/html'];
  for (const [order, part] of (accept ?? '').toLowerCase().split(',').entries()) {
    const [range, ...parameters] = part.trim().split(';').map((token) => token.trim());
    const q = parameters.find((parameter) => /^q\s*=/.test(parameter));
    const value = q?.slice(q.indexOf('=') + 1).trim();
    const weight = q === undefined ? 1 : /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/.test(value) ? Number(value) : 0;
    const specificity = htmlTypes.indexOf(range);
    if (range === 'text/markdown' && (!markdown || weight > markdown.weight)) {
      markdown = { weight, order };
    }
    if (specificity >= 0 && (!html || specificity > html.specificity || (specificity === html.specificity && weight > html.weight))) {
      html = { weight, specificity, order };
    }
  }
  return !!markdown?.weight && (!html || markdown.weight > html.weight
    || (markdown.weight === html.weight && (html.specificity < 2 || markdown.order < html.order)));
}

function varyAccept(headers) {
  const vary = headers.get('Vary');
  if (!vary?.split(',').some((value) => ['accept', '*'].includes(value.trim().toLowerCase()))) {
    headers.append('Vary', 'Accept');
  }
}

function publicHeaders(type) {
  return new Headers({
    'Content-Type': type,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Expose-Headers': 'ETag, Link',
    'X-Content-Type-Options': 'nosniff',
  });
}

async function representation(request, body, headers) {
  const bytes = new TextEncoder().encode(body);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const etag = '"' + Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('') + '"';
  headers.set('Cache-Control', cache);
  headers.set('ETag', etag);
  const validators = request.headers.get('If-None-Match')?.split(',') ?? [];
  if (validators.some((tag) => tag.trim() === '*' || tag.trim().replace(/^W\//, '') === etag)) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(request.method === 'HEAD' ? null : bytes, { headers });
}

function apiError(request, status, message) {
  const headers = publicHeaders('application/json; charset=utf-8');
  headers.set('Cache-Control', 'no-store');
  headers.set('X-Robots-Tag', 'noindex');
  if (status === 405) headers.set('Allow', allowedMethods);
  return new Response(request.method === 'HEAD' ? null : JSON.stringify({ error: message }), { status, headers });
}

function options() {
  const headers = publicHeaders('application/json; charset=utf-8');
  headers.set('Allow', allowedMethods);
  headers.set('Access-Control-Allow-Methods', allowedMethods);
  headers.set('Access-Control-Allow-Headers', 'If-None-Match');
  return new Response(null, { status: 204, headers });
}

function parseSearch(params) {
  const keys = [...params.keys()];
  if (new Set(keys).size !== keys.length || keys.some((key) => !['q', 'area', 'access', 'status'].includes(key))) return null;
  const q = params.get('q') ?? '';
  const area = params.get('area');
  const access = params.get('access');
  const status = params.get('status');
  if ([...q].length > maxQueryLength || (area !== null && !areas.includes(area))
    || (access !== null && !accesses.includes(access))
    || (status !== null && !statuses.includes(status))) return null;
  return { q, area, access, status };
}

async function api(request, url) {
  const path = url.pathname;
  const item = /^\/api\/projects\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(path);
  if (!item && path !== '/api/projects' && path !== '/api/openapi.json') {
    return apiError(request, 404, 'Recurso inexistente.');
  }
  if (request.method === 'OPTIONS') return options();
  if (!['GET', 'HEAD'].includes(request.method)) return apiError(request, 405, 'Método não permitido.');

  let data;
  let type = 'application/json';
  if (path === '/api/openapi.json') {
    data = openApi;
    type = openapiType;
  } else if (item) {
    const project = bySlug.get(item[1]);
    if (!project) return apiError(request, 404, 'Projeto inexistente.');
    data = projectDetail(project);
  } else {
    const query = parseSearch(url.searchParams);
    if (!query) return apiError(request, 400, 'Usa q, area, access ou status com valores válidos e sem repetir parâmetros.');
    data = listProjects(query.q, query.area, query.access, undefined, query.status);
  }

  const headers = publicHeaders(type);
  headers.set('X-Robots-Tag', 'noindex');
  headers.set('Link', catalogueLinks);
  return representation(request, JSON.stringify(data), headers);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === mcpPath) return serveMcp(request, env);
    if (path === mcpCardPath || path === wellKnownMcpCardPath) {
      if (request.method === 'OPTIONS') return options();
      if (!['GET', 'HEAD'].includes(request.method)) return apiError(request, 405, 'Método não permitido.');
      const compatibility = path === wellKnownMcpCardPath;
      const headers = publicHeaders(compatibility ? 'application/json' : mcpCardType);
      return representation(request, JSON.stringify(compatibility ? wellKnownMcpCard : mcpCard), headers);
    }
    if (path.startsWith('/api/') && path !== '/api/') return api(request, url);

    const discoveryType = discoveryTypes.get(path) ?? (
      /^\/\.well-known\/agent-skills\/[a-z0-9-]+\/SKILL\.md$/.test(path) ? 'text/markdown; charset=utf-8' : null
    );
    if (discoveryType) {
      if (request.method === 'OPTIONS') return options();
      if (!['GET', 'HEAD'].includes(request.method)) return apiError(request, 405, 'Método não permitido.');
      const artifact = path === ardPath ? new Request(new URL(legacyArdPath, url), request) : request;
      const response = await env.ASSETS.fetch(artifact);
      if (![200, 304].includes(response.status)) return response;
      const headers = new Headers(response.headers);
      for (const [name, value] of publicHeaders(discoveryType)) headers.set(name, value);
      return new Response(response.body, { status: response.status, headers });
    }

    const project = bySlug.get(path.slice(1));
    if (!['GET', 'HEAD'].includes(request.method) || (path !== '/' && !project)) return env.ASSETS.fetch(request);
    const links = [
      `<${origin}${path}>; rel="canonical"`,
      catalogueLinks,
      ...(project ? [`</api/projects/${project.slug}>; rel="describedby"; type="application/json"`] : []),
    ].join(', ');

    if (prefersMarkdown(request.headers.get('Accept'))) {
      const headers = publicHeaders('text/markdown; charset=utf-8');
      headers.set('Content-Language', 'pt-PT');
      headers.set('Vary', 'Accept');
      headers.set('Link', links);
      return representation(request, project ? projectMarkdown(project) : homeMarkdown, headers);
    }

    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    varyAccept(headers);
    headers.append('Link', links);
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },
};
