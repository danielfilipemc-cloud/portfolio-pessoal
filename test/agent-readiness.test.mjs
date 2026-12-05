import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { projects } from '../projects.mjs';
import worker, { prefersMarkdown } from '../src/index.mjs';

const publicDir = new URL('../public/', import.meta.url);
const target = process.env.PORTFOLIO_TEST_URL;
const base = target || 'https://dfcoelho.com';

async function localAsset(request) {
  const { pathname } = new URL(request.url);
  const path = pathname === '/' ? '/index.html' : pathname === '/api' || projects.some(({ slug }) => pathname === '/' + slug)
    ? pathname + '.html' : pathname;
  const body = await readFile(new URL('.' + path, publicDir)).catch(() => null);
  const status = body ? 200 : 404;
  const headers = { 'Content-Type': path.endsWith('.html') || !body ? 'text/html; charset=utf-8' : 'application/octet-stream' };
  if (body && path.endsWith('.html')) headers.Vary = 'Accept-Encoding';
  return new Response(request.method === 'HEAD' ? null : body, { status, headers });
}

function request(path, options) {
  const req = new Request(base + path, options);
  return target ? fetch(req, { redirect: 'manual' }) : worker.fetch(req, { ASSETS: { fetch: localAsset } });
}

test('Markdown opt-in respects the media quality and preference order', () => {
  for (const accept of [
    'text/markdown', 'text/markdown, */*;q=0.9', 'TEXT/MARKDOWN; charset=utf-8',
    'text/markdown;q=0.9, text/html;q=0.2', 'text/markdown,text/html', 'text/*,text/markdown',
  ]) assert.equal(prefersMarkdown(accept), true, accept);
  for (const accept of [
    null, '*/*', 'text/html', 'application/json', 'text/*', 'text/markdown;q=0', 'text/markdown;q=invalid',
    'text/html,text/markdown', 'text/html;q=0.8,text/markdown;q=0.5',
  ]) assert.equal(prefersMarkdown(accept), false, accept);
});

for (const [path, name] of [['/', 'Daniel Coelho'], ...projects.map(({ slug, name }) => ['/' + slug, name])]) {
  test(path + ' offers matching HTML and Markdown', async () => {
    const [html, markdown] = await Promise.all([
      request(path),
      request(path, { headers: { Accept: 'text/markdown' } }),
    ]);
    assert.equal(html.status, 200);
    assert.equal(markdown.status, 200);
    assert.match(html.headers.get('Content-Type'), /^text\/html(?:;|$)/i);
    assert.match(markdown.headers.get('Content-Type'), /^text\/markdown(?:;|$)/i);
    for (const response of [html, markdown]) {
      assert.match(response.headers.get('Vary'), /(?:^|,\s*)Accept(?:,|$)/i);
      assert.match(response.headers.get('Link'), /rel="api-catalog"/);
      assert.match(response.headers.get('Link'), /rel="canonical"/);
    }
    const markup = await html.text();
    assert.match(markup, /<html lang="pt-PT">/);
    assert.match(markup, /<link rel="canonical" href="https:\/\//);
    assert.ok((await markdown.text()).startsWith('# ' + name + '\n'));
  });
}

test('HEAD and conditional requests preserve metadata without mixing representations', async () => {
  const md = { Accept: 'text/markdown' };
  const markdown = await request('/', { headers: md });
  const etag = markdown.headers.get('ETag');
  assert.ok(etag);
  assert.match(markdown.headers.get('Cache-Control'), /must-revalidate/);
  const head = await request('/', { method: 'HEAD', headers: md });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  assert.equal(head.headers.get('ETag'), etag);
  const cached = await request('/', { headers: { ...md, 'If-None-Match': etag } });
  assert.equal(cached.status, 304);
  assert.match(cached.headers.get('Vary'), /^Accept(?:,|$)/i);
  assert.equal(await cached.text(), '');
  const html = await request('/', { headers: { Accept: 'text/html', 'If-None-Match': etag } });
  assert.equal(html.status, 200);
  assert.match(html.headers.get('Content-Type'), /^text\/html/i);
  const qZero = await request('/', { headers: { Accept: 'text/markdown;q=0, text/html' } });
  assert.match(qZero.headers.get('Content-Type'), /^text\/html/i);
  if (html.headers.has('ETag')) {
    const cachedHtml = await request('/', { headers: { Accept: 'text/html', 'If-None-Match': html.headers.get('ETag') } });
    assert.equal(cachedHtml.status, 304);
    assert.match(cachedHtml.headers.get('Vary'), /(?:^|,\s*)Accept(?:,|$)/i);
  }
});

test('API returns public fields and filters with the same project data', async () => {
  const list = await request('/api/projects');
  assert.equal(list.status, 200);
  assert.equal(list.headers.get('Access-Control-Allow-Origin'), '*');
  assert.equal(list.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(list.headers.get('X-Robots-Tag'), 'noindex');
  const data = await list.json();
  assert.equal(data.count, projects.length);
  assert.deepEqual(data.items.map(({ slug }) => slug), projects.map(({ slug }) => slug));
  assert.deepEqual(Object.keys(data.items[0]), ['slug', 'name', 'area', 'access', 'accessLabel', 'status', 'statusLabel', 'summary', 'url']);
  const result = await (await request('/api/projects?q=financas&area=Finan%C3%A7as&access=local')).json();
  assert.deepEqual(result.items.map(({ slug }) => slug), ['dashboard-financas']);
  assert.deepEqual((await (await request('/api/projects?q=essencia')).json()).items.map(({ slug }) => slug), ['essencia']);
  assert.equal((await (await request('/api/projects?q=sem-correspondencia-aqui')).json()).count, 0);

  const publicEssencia = await (await request('/api/projects/essencia')).json();
  assert.equal(publicEssencia.access, 'public');
  assert.equal(publicEssencia.link.url, 'https://appessencia.com/');
  const portfolio = await (await request('/api/projects/portefolio')).json();
  assert.ok(portfolio.technologies.items.includes('MCP'));
  const detail = await (await request('/api/projects/dashboard-financas')).json();
  assert.ok(detail.features.length);
  assert.equal(detail.access, 'local');
  assert.equal(detail.link, undefined);
  assert.deepEqual(detail.technologies.items, ['HTML']);
  assert.match(detail.demonstration.url, /#demo-title$/);
  assert.deepEqual(Object.keys(detail), [
    'slug', 'name', 'area', 'access', 'accessLabel', 'status', 'statusLabel', 'summary', 'url',
    'description', 'features', 'evidence', 'image', 'demonstration', 'technologies',
  ]);
});

test('API is read-only and reports invalid requests without reflecting their input', async () => {
  for (const path of [
    '/api/projects?status=error', '/api/projects?status=development&status=paused', '/api/projects?access=error', '/api/projects?area=', '/api/projects?q=a&q=b',
    '/api/projects?extra=%3Cscript%3E', '/api/projects?q=' + 'a'.repeat(121),
  ]) {
    const response = await request(path);
    assert.equal(response.status, 400, path);
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
    assert.doesNotMatch(await response.text(), /<script>/);
  }
  assert.equal((await request('/api/projects/inexistente')).status, 404);
  assert.equal((await request('/api/projects/%2Ftest')).status, 404);
  assert.equal((await request('/api/inexistente')).status, 404);
  const write = await request('/api/projects', { method: 'POST' });
  assert.equal(write.status, 405);
  assert.equal(write.headers.get('Allow'), 'GET, HEAD, OPTIONS');
  const preflight = await request('/api/projects', { method: 'OPTIONS', headers: {
    Origin: 'https://example.test', 'Access-Control-Request-Method': 'GET',
  } });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), '*');
  assert.equal(preflight.headers.get('Access-Control-Allow-Credentials'), null);
});

test('OpenAPI and discovery resources link to real responses and verify skill digests', async () => {
  const response = await request('/.well-known/api-catalog');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Content-Type'), 'application/linkset+json');
  const { linkset: [api] } = await response.json();
  assert.equal((await request(new URL(api.anchor).pathname)).status, 200);
  for (const relation of ['service-doc', 'service-desc']) {
    const entry = api[relation][0];
    const service = await request(new URL(entry.href).pathname);
    assert.equal(service.status, 200);
    assert.ok(service.headers.get('Content-Type').startsWith(entry.type));
    if (relation === 'service-desc') {
      const { openapi, paths } = await service.json();
      assert.equal(openapi, '3.1.1');
      assert.equal(paths['/api/projects'].get.operationId, 'listProjects');
      assert.equal(paths['/api/projects/{slug}'].get.operationId, 'getProject');
    }
  }
  const index = await (await request('/.well-known/agent-skills/index.json')).json();
  assert.match(index.$schema, /\/0\.2\.0\/schema\.json$/);
  assert.equal(index.skills.length, 2);
  for (const skill of index.skills) {
    const artifact = await request(new URL(skill.url).pathname);
    assert.equal(artifact.status, 200);
    assert.match(artifact.headers.get('Content-Type'), /^text\/markdown/i);
    const bytes = Buffer.from(await artifact.arrayBuffer());
    assert.equal(skill.digest, 'sha256:' + createHash('sha256').update(bytes).digest('hex'));
    assert.ok(bytes.toString('utf8').startsWith('---\nname: ' + skill.name));
  }
  const manifest = await request('/.well-known/ard.json');
  assert.equal(manifest.status, 200);
  assert.equal(manifest.headers.get('Content-Type'), 'application/ai-catalog+json');
  assert.equal(manifest.headers.get('Access-Control-Allow-Origin'), '*');
  const manifestText = await manifest.text();
  const compatible = await request('/.well-known/ai-catalog.json');
  assert.equal(compatible.status, 200);
  assert.equal(compatible.headers.get('Content-Type'), 'application/ai-catalog+json');
  assert.equal(await compatible.text(), manifestText);
  const { entries, specVersion } = JSON.parse(manifestText);
  assert.equal(specVersion, '0.9');
  assert.equal(entries.length, 4);
  for (const entry of entries) {
    assert.match(entry.identifier, /^urn:air:[^:]+:[^:]+:[^:]+$/);
    assert.equal(entry.data, undefined);
    assert.equal((await request(new URL(entry.url).pathname)).status, 200);
  }
  assert.equal((await request('/.well-known/mcp/server-card.json')).status, 200);
});

test('robots publishes the policy and discovery pointers without changing crawl access', async () => {
  const robots = await (await request('/robots.txt')).text();
  assert.match(robots, /^User-agent: \*\r?\nAllow: \/\r?\nContent-Signal: ai-train=no, search=yes, ai-input=yes/m);
  assert.match(robots, /^Sitemap: https:\/\/[^/]+\/sitemap\.xml/m);
  assert.match(robots, /^Agentmap: https:\/\/[^/]+\/\.well-known\/ard\.json/m);
  const sitemap = await (await request('/sitemap.xml')).text();
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, projects.length + 1);
});

test('development status is independent of access and consistent with HTML and Markdown', async () => {
  const data = await (await request('/api/projects?status=development&access=public')).json();
  assert.deepEqual(data.items.map(x=>x.slug), projects.filter(x=>x.status==='development'&&x.access==='public').map(x=>x.slug));
  assert.ok(data.filters.statuses.completed);
  for(const p of projects){
    const detail=await (await request('/api/projects/'+p.slug)).json();
    assert.equal(detail.status,p.status);
    const html=await (await request('/'+p.slug)).text();
    assert.ok(html.includes('data-stage="'+p.status+'"'));
    const md=await (await request('/'+p.slug,{headers:{Accept:'text/markdown'}})).text();
    assert.ok(md.includes('**Estado** — '+detail.statusLabel));
  }
});
