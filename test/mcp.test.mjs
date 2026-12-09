import test from 'node:test';
import assert from 'node:assert/strict';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import worker from '../src/index.mjs';
import { projects, status } from '../projects.mjs';
import { mcpProtocolVersions, mcpServerInfo } from '../src/mcp-card.mjs';

const target = process.env.PORTFOLIO_TEST_URL;
const origin = target || 'https://portfolio.example.test';
const limit = { limit: async () => ({ success: true }) };
const descriptions = ['consultar_portefolio', 'consultar_projeto', 'listar_projetos', 'listar_tecnologias', 'pesquisar_projetos'];
const userAgent = 'Portfolio-MCP-QA/1.0 (Daniel Coelho portfolio interoperability test)';

function request(path, options) {
  const req = new Request(origin + path, options);
  return target ? fetch(req) : worker.fetch(req, { MCP_RATE_LIMITER: limit });
}

function connection() {
  return new StreamableHTTPClientTransport(new URL(origin + '/mcp'), {
    requestInit: { headers: { 'User-Agent': userAgent } },
    ...(!target && { fetch: (url, options) => worker.fetch(new Request(url, options), { MCP_RATE_LIMITER: limit }) }),
  });
}

test('Server Cards and AI Catalog describe the live endpoint without credentials', async () => {
  const standard = await request('/mcp/server-card', { headers: { Accept: 'application/mcp-server-card+json' } });
  assert.equal(standard.status, 200);
  assert.equal(standard.headers.get('Content-Type'), 'application/mcp-server-card+json');
  assert.equal(standard.headers.get('Access-Control-Allow-Origin'), '*');
  const card = await standard.json();
  assert.equal(card.name, mcpServerInfo.name);
  assert.equal(card.version, mcpServerInfo.version);
  assert.equal(card.remotes[0].type, 'streamable-http');
  assert.equal(new URL(card.remotes[0].url).pathname, '/mcp');
  assert.deepEqual(card.remotes[0].supportedProtocolVersions, mcpProtocolVersions);
  assert.equal(card.remotes[0].headers, undefined);
  assert.equal(card.tools, undefined);
  const legacy = await request('/.well-known/mcp/server-card.json');
  assert.equal(legacy.status, 200);
  assert.equal(legacy.headers.get('Content-Type'), 'application/json');
  const compatibility = await legacy.json();
  assert.equal(compatibility.serverInfo.name, card.name);
  assert.equal(compatibility.transport.endpoint, card.remotes[0].url);
  assert.deepEqual(Object.keys(compatibility.capabilities), ['tools']);
});

for (const [era, negotiation] of [['legacy', { mode: 'legacy' }], ['modern', { mode: { pin: '2026-07-28' } }]]) {
  test('Official SDK connects, lists and executes all read-only tools in ' + era, async () => {
    const client = new Client({ name: 'portfolio-qa', version: '1.0.0' }, { versionNegotiation: negotiation });
    const transport = connection();
    try {
      await client.connect(transport);
      assert.equal(client.getProtocolEra(), era);
      assert.equal(client.getServerVersion().name, mcpServerInfo.name);
      assert.ok(client.getServerCapabilities().tools);
      const { tools } = await client.listTools();
      assert.deepEqual(tools.map(({ name }) => name).sort(), descriptions);
      for (const tool of tools) {
        assert.equal(tool.annotations.readOnlyHint, true);
        assert.equal(tool.annotations.destructiveHint, false);
        assert.equal(tool.inputSchema.additionalProperties, false);
      }

      const call = (name, args) => client.callTool({ name, arguments: args });
      assert.equal((await call('listar_projetos', {})).structuredContent.count, projects.length);
      const technologies = await call('listar_tecnologias', { q: 'python' });
      assert.deepEqual(technologies.structuredContent.items.map((item) => item.name), ['Python']);
      assert.equal(technologies.structuredContent.items[0].projects[0].slug, 'discord-bot');
      assert.match(technologies.structuredContent.items[0].projects[0].source, /^https:\/\/github\.com\//);
      const discord = projects.find(({ slug }) => slug === 'discord-bot');
      const filters = { q: 'Discord', area: 'Automação', access: 'source', technology: 'python' };
      const search = await call('pesquisar_projetos', { ...filters, status: discord.status });
      assert.deepEqual(search.structuredContent.items.map(({ slug }) => slug), ['discord-bot']);
      assert.equal(search.structuredContent.items[0].status, discord.status);
      const otherStatus = Object.keys(status).find(code => code !== discord.status);
      assert.equal((await call('pesquisar_projetos', { ...filters, status: otherStatus })).structuredContent.count, 0);
      const project = await call('consultar_projeto', { slug: 'dashboard-financas' });
      assert.deepEqual(project.structuredContent.technologies.items, ['HTML']);
      assert.equal(project.structuredContent.link, undefined);
      const site = await call('consultar_portefolio', {});
      assert.equal(site.structuredContent.catalogue.count, projects.length);
      assert.match(site.structuredContent.mcp, /\/mcp$/);
      assert.equal((await call('consultar_projeto', { slug: 'projeto-inexistente' })).isError, true);
      for (const input of [{ q: 'a'.repeat(121) }, { q: 'dados', area: 'Inválida' }, { q: 'dados', extra: 'inválido' }]) {
        // The SDK represents tool input errors either as an isError result or a protocol error.
        const answer = await call('pesquisar_projetos', input).catch((error) => ({ isError: true, transportError: error.code }));
        assert.equal(answer.isError, true);
        assert.ok(!answer.transportError || answer.transportError === -32602);
      }
    } finally {
      await client.close();
    }
  });
}

test('MCP rejects unsupported methods, untrusted origins, and excessive payloads', async () => {
  const method = await request('/mcp');
  assert.equal(method.status, 405);
  assert.equal(method.headers.get('Allow'), 'POST');
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'User-Agent': userAgent };
  const originError = await request('/mcp', { method: 'POST', headers: { ...headers, Origin: 'https://outra-origem.example' }, body: '{}' });
  assert.equal(originError.status, 403);
  const large = await request('/mcp', { method: 'POST', headers, body: JSON.stringify({ value: 'x'.repeat(17_000) }) });
  assert.equal(large.status, 413);
  assert.equal(large.headers.get('Cache-Control'), 'no-store');

  const write = await request('/mcp', {
    method: 'POST', headers,
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'resources/write', params: {} }),
  });
  assert.match(await write.text(), /-32601/);
});

test('MCP applies the binding to the trusted caller key and fails closed', async () => {
  const req = new Request(origin + '/mcp', { method: 'POST', headers: { 'CF-Connecting-IP': '192.0.2.42', 'X-Forwarded-For': '203.0.113.1' } });
  let key;
  const rejected = await worker.fetch(req, { MCP_RATE_LIMITER: { limit: async (value) => {
    key = value.key;
    return { success: false };
  } } });
  assert.equal(key, 'mcp:192.0.2.42');
  assert.equal(rejected.status, 429);
  assert.equal(rejected.headers.get('Retry-After'), '60');
  assert.doesNotMatch(await rejected.text(), /192\.0\.2/);
  assert.equal((await worker.fetch(req, {})).status, 503);
});
