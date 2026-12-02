import { access as accessLabels, featured, projects } from '../projects.mjs';
import { access, readFile, writeFile } from 'node:fs/promises';
import { strict as assert } from 'node:assert';
import { ardPath, ardType, demonstrations, families, homeCopy, legacyArdPath, milestones, origin, repository } from '../site-content.mjs';
import { generatedDiscovery } from './discovery.mjs';

const publicDir = new URL('../public/', import.meta.url);
const projectBySlug = new Map(projects.map(project => [project.slug, project]));
const check = process.argv.includes('--check');

const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);
const asset = (file) => '/assets/' + escape(file);
const route = (slug) => '/' + escape(slug);
const title = (name) => name + ' · Daniel Coelho';
const selected = featured.map((slug) => projectBySlug.get(slug));
const areas = [...new Set(projects.map((project) => project.area))]
  .sort((left, right) => left.localeCompare(right, 'pt'));

async function write(name, markup) {
  const file = new URL(name, publicDir);
  const text = markup.replace(/[ \t]+$/gm, '');
  if (check) {
    const previous = await readFile(file, 'utf8');
    assert.equal(previous.replace(/\r\n/g, '\n'), text, `Atualizar public/${name} com node scripts/build.mjs`);
  } else {
    await writeFile(file, text, 'utf8');
  }
}

function frame({ heading, description, canonical, body, noindex = false, image, agentTools = false }) {
  return `<!doctype html>
<html lang="pt-PT">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(heading)}</title>
  <meta name="description" content="${escape(description)}">
  <meta name="theme-color" content="#111f24">
  ${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${origin}${canonical}">
  <meta property="og:url" content="${origin}${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escape(heading)}">
  <meta property="og:description" content="${escape(description)}">${image ? `
  <meta property="og:image" content="${origin}${asset(image.file)}">
  <meta property="og:image:alt" content="${escape(image.alt)}">` : ''}`}
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/style.css">
  <script type="module" src="/catalogo.js"></script>${agentTools ? `
  <link rel="ard" href="${ardPath}" type="${ardType}">
  <link rel="ai-catalog" href="${legacyArdPath}" type="${ardType}">
  <script type="module" src="/agent-tools.mjs"></script>` : ''}
</head>
<body>
  <a class="skip" href="#conteudo">Saltar para o conteúdo</a>
  <header class="masthead">
    <div class="topbar wrap">
      <a class="brand" href="/" aria-label="Daniel Coelho, início">dc<span>.</span></a>
      <nav aria-label="Navegação principal">
        <a href="/#catalogo">Projetos</a>${agentTools ? `
        <a href="/#ecossistema">Ecossistema</a>` : ''}
        <a href="/#sobre">Sobre mim</a>
        <button id="theme" type="button" aria-label="Tema escuro" aria-pressed="false" title="Tema escuro" hidden><span aria-hidden="true">◐</span></button>
      </nav>
    </div>
  </header>
  <main id="conteudo" tabindex="-1">${body}</main>
  <footer class="footer">
    <div class="wrap">
      <span>Daniel Coelho · Portefólio pessoal</span>
      <a href="${repository}">Código do portefólio</a>
      <a href="#conteudo">Voltar ao topo</a>
    </div>
  </footer>
</body>
</html>
`;
}

function imageTag(image, className = '', alt = image.alt) {
  const dimensions = image.width ? ` width="${image.width}" height="${image.height}"` : '';
  return `<img${className ? ` class="${className}"` : ''} src="${asset(image.file)}" alt="${escape(alt)}"${dimensions} loading="lazy" decoding="async">`;
}

function feature(project) {
  const { name, summary, image, logo, area, color } = project;
  const visual = image ? imageTag(image, 'cover-image', '') : logo
    ? imageTag({ file: logo }, 'cover-logo', '')
    : `<span class="cover-name" aria-hidden="true">${escape(name)}</span>`;
  return `<a class="feature" href="${route(project.slug)}">
          <div class="feature-visual" style="--cover:${color || '#dce8df'}">${visual}</div>
          <div class="feature-copy">
            <p class="meta">${escape(area)}</p>
            <h3>${escape(name)}</h3>
            <p>${escape(summary)}</p>
          </div>
        </a>`;
}

function entry(project) {
  return `<li data-project data-area="${escape(project.area)}" data-access="${project.access}">
          <a class="entry" href="${route(project.slug)}">
            <span class="entry-title"><strong>${escape(project.name)}</strong><small>${escape(project.summary)}</small></span>
            <span class="entry-area">${escape(project.area)}</span>
            <span class="entry-state">${accessLabels[project.access]}</span>
            <span class="entry-more" aria-hidden="true">›</span>
          </a>
        </li>`;
}

function options(values) {
  return values.map(([value, name]) => `<option value="${escape(value)}">${escape(name)}</option>`).join('');
}

function home() {
  return frame({
    heading: homeCopy.title,
    description: homeCopy.description,
    canonical: '/',
    agentTools: true,
    body: `
    <section class="hero">
      <div class="hero-inner wrap">
        <div><p class="hero-label">Portefólio pessoal · Portugal</p><h1>Daniel<br>Coelho<span>.</span></h1></div>
        <div class="hero-copy">
          <p><strong>${escape(homeCopy.lead)}</strong> ${escape(homeCopy.intro)}</p>
          <a class="button button-light" href="#catalogo">Explorar projetos</a>
          <div class="hero-stats"><div><strong>16</strong><span>Projetos documentados</span></div><div><strong>3</strong><span>Sites e aplicações públicos</span></div><div><strong>10</strong><span>Áreas exploradas</span></div></div>
        </div>
      </div>
    </section>
    <section class="section wrap" aria-labelledby="destaques">
      <div class="section-head">
        <h2 id="destaques">Em destaque</h2>
        <p>${escape(homeCopy.highlights)}</p>
      </div>
      <div class="features">
        ${selected.map(feature).join('\n        ')}
      </div>
    </section>
    <section class="section catalogue" id="catalogo" aria-labelledby="catalogo-titulo">
      <div class="wrap">
        <div class="section-head">
          <h2 id="catalogo-titulo">Todos os projetos</h2>
          <p>Abre cada ficha para conhecer a aplicação, as funcionalidades e o acesso disponível.</p>
        </div>
        <form class="filters" role="search" aria-label="Filtrar projetos" toolname="filtrar_catalogo_visivel" tooldescription="Filtra a lista de projetos apresentada nesta página e devolve as fichas correspondentes." toolautosubmit hidden>
          <div class="filter-field"><label for="search">Pesquisar projeto</label><input id="search" name="q" toolparamdescription="Termos a pesquisar." type="search" placeholder="Nome ou tema" autocomplete="off"></div>
          <div class="filter-field"><label for="area">Área</label><select id="area" name="area" toolparamdescription="Área do projeto. Vazio significa todas."><option value="">Todas</option>${options(areas.map((area) => [area, area]))}</select></div>
          <div class="filter-field"><label for="availability">Acesso</label><select id="availability" name="access" toolparamdescription="Modalidade de acesso. Vazio significa todas."><option value="">Todos</option>${options(Object.entries(accessLabels))}</select></div>
          <button type="reset">Limpar filtros</button>
        </form>
        <p class="filter-status" id="results" role="status" hidden></p>
        <ul class="list">
          ${projects.map(entry).join('\n          ')}
        </ul>
      </div>
    </section>
    <section class="section wrap demo-discovery" aria-labelledby="try-title"><div class="section-head"><div><p class="editorial-label">Experimentar / demonstrações</p><h2 id="try-title">Ideias em ação.</h2></div><p>${escape(homeCopy.demonstrations)}</p></div><div class="demo-discovery-grid">${Object.entries(demonstrations).map(([slug, demo]) => `<a href="${route(slug)}#demo-title"><strong>${escape(projectBySlug.get(slug).name)}</strong><span>${escape(demo.link)} ↗</span></a>`).join('')}</div></section>
    <section class="section ecosystem" id="ecossistema" aria-labelledby="eco-title">
      <div class="wrap">
        <div class="section-head"><div><p class="editorial-label">02 / Ligações</p><h2 id="eco-title">Um laboratório de ideias.</h2></div><p>${escape(homeCopy.ecosystem)}</p></div>
        <div class="eco-grid">${families.map(([label, description, slugs], index) => `<article class="eco-group"><span class="eco-number">${String(index + 1).padStart(2, '0')}</span><h3>${escape(label)}</h3><p>${escape(description)}</p><div class="eco-links">${slugs.map((slug) => `<a href="${route(slug)}">${escape(projectBySlug.get(slug).name)} <span aria-hidden="true">↗</span></a>`).join('')}</div></article>`).join('')}</div>
        <aside class="eco-relation"><div><p class="editorial-label">Relação documentada</p><h3>QuantFolio → CryptoLab</h3></div><p>O CryptoLab foi recuperado como módulo do QuantFolio, com interface própria. O <a href="/cryptoshield">CryptoShield</a> é uma aplicação distinta, dedicada ao risco.</p></aside>
      </div>
    </section>
    <section class="section journey wrap" id="percurso" aria-labelledby="journey-title">
      <div class="section-head"><div><p class="editorial-label">03 / Arquivo</p><h2 id="journey-title">Construir, recuperar, partilhar.</h2></div><p>${escape(homeCopy.archive)}</p></div>
      <ol class="journey-list">${milestones.map(([date, label, name, description]) => `<li><time datetime="${date}">${escape(label)}</time><h3>${escape(name)}</h3><p>${escape(description)}</p></li>`).join('')}</ol>
    </section>
    <section class="section about" id="sobre" aria-labelledby="sobre-titulo">
      <div class="wrap about-grid">
        <h2 id="sobre-titulo">Sobre mim</h2>
        <div>
          ${homeCopy.bio.map((paragraph) => `<p>${escape(paragraph)}</p>`).join('\n          ')}
        </div>
      </div>
    </section>`,
  });
}

const portfolioDemos = {
  'cabaz-certeiro': `<section class="section wrap demo-section" aria-labelledby="demo-title"><div class="demo-intro"><p class="editorial-label">Experiência interativa / 01</p><h2 id="demo-title">${escape(demonstrations['cabaz-certeiro'].title)}</h2><p>${escape(demonstrations['cabaz-certeiro'].description)}</p></div><div class="demo-panel" data-demo="basket"><form class="demo-form"><div class="demo-table"><div class="demo-row demo-head"><span>Produto</span><span>Quantidade</span><span>Loja A</span><span>Loja B</span></div><div class="demo-row"><label for="d-eggs">Ovos (6 un.)</label><input id="d-eggs" type="number" min="0" max="20" step="1" value="1" data-price-a="1.75" data-price-b="1.95"><span>1,75 €</span><span>1,95 €</span></div><div class="demo-row"><label for="d-milk">Leite (1 L)</label><input id="d-milk" type="number" min="0" max="20" step="1" value="2" data-price-a="0.89" data-price-b="0.79"><span>0,89 €</span><span>0,79 €</span></div><div class="demo-row"><label for="d-rice">Arroz (1 kg)</label><input id="d-rice" type="number" min="0" max="20" step="1" value="1" data-price-a="1.39" data-price-b="1.49"><span>1,39 €</span><span>1,49 €</span></div></div><div class="demo-totals" aria-live="polite"><div><span>Loja A</span><strong data-total-a>4,92 €</strong></div><div><span>Loja B</span><strong data-total-b>5,02 €</strong></div><div><span>Diferença</span><strong data-difference>0,10 €</strong></div></div><p data-result role="status">Loja A é a mais económica neste exemplo.</p><button class="button button-outline" type="reset">Repor exemplo</button></form></div><noscript><p>Ativa JavaScript para recalcular os valores.</p></noscript></section>`,
  'dashboard-financas': `<section class="section wrap demo-section" aria-labelledby="demo-title"><div class="demo-intro"><p class="editorial-label">Experiência interativa / 02</p><h2 id="demo-title">${escape(demonstrations['dashboard-financas'].title)}</h2><p>${escape(demonstrations['dashboard-financas'].description)}</p></div><div class="demo-panel" data-demo="budget"><form class="demo-form"><div class="demo-fields"><label>Rendimento mensal (€)<input type="number" min="0" max="100000" step="1" value="1800" data-income></label><label>Habitação (€)<input type="number" min="0" max="100000" step="1" value="650" data-expense></label><label>Alimentação (€)<input type="number" min="0" max="100000" step="1" value="300" data-expense></label><label>Transportes (€)<input type="number" min="0" max="100000" step="1" value="180" data-expense></label><label>Outras despesas (€)<input type="number" min="0" max="100000" step="1" value="220" data-expense></label></div><div class="demo-totals" aria-live="polite"><div><span>Despesas</span><strong data-spent>1 350,00 €</strong></div><div><span>Saldo mensal</span><strong data-balance>450,00 €</strong></div><div><span>Taxa de poupança</span><strong data-rate>25%</strong></div></div><div class="demo-meter" aria-hidden="true"><div data-meter style="width:75%"></div></div><p data-result role="status">75% do rendimento destinado a despesas.</p><div class="demo-actions"><button type="button" class="button button-outline" data-privacy aria-pressed="false">Ocultar montantes</button><button type="reset" class="button button-outline">Repor exemplo</button></div></form></div><noscript><p>Ativa JavaScript para recalcular os valores.</p></noscript></section>`,
  'essencia': `<section class="section wrap demo-section" aria-labelledby="demo-title"><div class="demo-intro"><p class="editorial-label">Experiência interativa / 03</p><h2 id="demo-title">${escape(demonstrations['essencia'].title)}</h2><p>${escape(demonstrations['essencia'].description)}</p></div><div class="demo-panel" data-demo="library"><label class="demo-search">Pesquisar conceitos<input type="search" data-library-search placeholder="Ex.: atenção ou hábito"></label><div class="demo-library"><article data-library-item><h3>Atenção</h3><p>Escolher conscientemente onde colocamos o foco.</p><small>Conceitos ligados: hábito · aprendizagem</small></article><article data-library-item><h3>Hábito</h3><p>Uma ação repetida que se torna mais fácil de iniciar.</p><small>Conceitos ligados: atenção · prática</small></article><article data-library-item><h3>Aprendizagem</h3><p>Transformar experiências em conhecimento recuperável.</p><small>Conceitos ligados: atenção · prática</small></article><article data-library-item><h3>Prática</h3><p>Experimentar e ajustar uma ideia ao longo do tempo.</p><small>Conceitos ligados: hábito · aprendizagem</small></article></div><p data-result role="status">4 ideias de exemplo.</p></div><noscript><p>Ativa JavaScript para pesquisar a biblioteca.</p></noscript></section>`
};

function detail(project) {
  const { name, area, summary, body, features, evidence, link, related, image, logo } = project;
  const heroMedia = image ? `
      <figure class="case-media">
        <a href="${asset(image.file)}" aria-label="Abrir a captura de ${escape(name)} em tamanho maior">${imageTag(image)}</a>
        <figcaption>${escape(image.caption)}</figcaption>
      </figure>` : '';
  const links = related?.map(({ slug, label }) => `<a href="${route(slug)}">${escape(label)}</a>`).join(' ') || '';
  return frame({
    heading: title(name),
    description: summary,
    canonical: route(project.slug),
    image,
    body: `
    <section class="section case-top">
      <div class="wrap">
        <a class="breadcrumb" href="/#catalogo">Voltar aos projetos</a>
        <div class="case-heading">
          <div>
            ${logo ? imageTag({ file: logo }, 'case-logo', '') : ''}
            <h1>${escape(name)}</h1>
            <p>${escape(summary)}</p>
          </div>
          <dl class="case-aside">
            <div><dt>Área</dt><dd>${escape(area)}</dd></div>
            <div><dt>Acesso</dt><dd>${accessLabels[project.access]}</dd></div>
            ${link ? `<div><dt>Ligação</dt><dd><a class="button button-outline" href="${escape(link.url)}">${escape(link.label)}</a></dd></div>` : ''}
          </dl>
        </div>${heroMedia}
      </div>
    </section>
    <div class="section wrap case-content">
      <section>
        <h2>Sobre o projeto</h2>
        <p>${escape(body)}</p>
      </section>
      <section>
        <h2>Funcionalidades</h2>
        <ul>${features.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>
      </section>
      <section class="case-proof">
        <h2>O que foi recuperado</h2>
        <p>${escape(evidence)}</p>
      </section>
      ${links ? `<section class="case-proof"><h2>Projetos relacionados</h2><p>${links}</p></section>` : ''}
    </div>${portfolioDemos[project.slug] || ''}`,
  });
}

assert.equal(projectBySlug.size, projects.length, 'Os identificadores devem ser únicos.');
assert(selected.every(Boolean), 'Os destaques devem existir no catálogo.');
for (const project of projects) {
  assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug));
  assert(project.name && project.area && project.summary && project.body && project.evidence);
  assert(project.features.length > 0 && Object.hasOwn(accessLabels, project.access));
  assert.equal(Boolean(project.link), ['public', 'source', 'site'].includes(project.access));
  if (project.link) assert.equal(new URL(project.link.url).protocol, 'https:');
  if (project.image) {
    assert(project.image.width > 0 && project.image.height > 0 && project.image.alt && project.image.caption);
  }
  assert((project.related ?? []).every(({ slug }) => projectBySlug.has(slug) && slug !== project.slug));
  for (const file of [project.image?.file, project.logo].filter(Boolean)) {
    assert(/^[a-z0-9-]+\.(?:webp|svg|png)$/.test(file));
    await access(new URL('assets/' + file, publicDir));
  }
  await write(project.slug + '.html', detail(project));
}
await write('index.html', home());
await write('api.html', frame({
  heading: title('API do catálogo'),
  description: 'Consultar e pesquisar, em JSON, as fichas públicas do portefólio.',
  canonical: '/api',
  body: `
    <section class="section case-top">
      <div class="wrap">
        <a class="breadcrumb" href="/#catalogo">Voltar aos projetos</a>
        <div class="case-heading"><div><h1>API do catálogo</h1><p>Consulta pública das fichas do portefólio em JSON.</p></div></div>
      </div>
    </section>
    <div class="section wrap case-content">
      <section>
        <h2>Pesquisar projetos</h2>
        <p><a href="/api/projects"><code>GET /api/projects</code></a> devolve a lista e os filtros disponíveis. Usa <code>q</code> para termos de pesquisa, <code>area</code> para a área e <code>access</code> para o código do tipo de acesso.</p>
        <p><a href="/api/projects?area=Finan%C3%A7as">Ver projetos de Finanças em JSON</a></p>
      </section>
      <section>
        <h2>Consultar uma ficha</h2>
        <p><code>GET /api/projects/{slug}</code> devolve as funcionalidades, o acesso e as ligações públicas quando disponíveis. <a href="/api/projects/cryptolab">Ver a ficha CryptoLab em JSON</a>.</p>
        <p>As fichas e a página inicial também respondem a <code>Accept: text/markdown</code>.</p>
      </section>
      <section class="case-proof">
        <h2>Documentação técnica</h2>
        <p>A API é de leitura e dispensa autenticação. Um filtro inválido devolve 400 e um projeto desconhecido devolve 404.</p>
        <p><a href="/api/openapi.json">Especificação OpenAPI</a> <a href="/.well-known/api-catalog">Catálogo de APIs</a></p>
      </section>
      <section class="case-proof" id="mcp">
        <h2>MCP remoto</h2>
        <p>Usa o endpoint <code>${origin}/mcp</code> num cliente com transporte Streamable HTTP. As ferramentas consultam o catálogo público e indicam as fontes das tecnologias documentadas.</p>
        <p><a href="/mcp/server-card">Server Card</a> <a href="/.well-known/mcp/server-card.json">Server Card de compatibilidade</a></p>
      </section>
    </div>`,
}));
for (const [name, content] of await generatedDiscovery()) {
  await write(name, content);
}
await write('404.html', frame({
  heading: title('Página não encontrada'),
  description: 'Página não encontrada no portefólio de Daniel Coelho.',
  noindex: true,
  body: `
    <section class="section wrap error">
      <h1>Página não encontrada</h1>
      <p>Usa o catálogo para encontrar o projeto que procuravas.</p>
      <a class="button button-outline" href="/#catalogo">Ver todos os projetos</a>
    </section>`,
}));
await write('sitemap.xml', [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...['/', ...projects.map(({ slug }) => route(slug))].map((page) => `  <url><loc>${origin}${page}</loc></url>`),
  '</urlset>',
  '',
].join('\n'));
console.log(`${projects.length} fichas ${check ? 'verificadas' : 'geradas'}.`);
