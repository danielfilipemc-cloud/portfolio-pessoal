import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { ardPath, legacyArdPath, origin } from '../site-content.mjs';
import { openapiType } from '../src/openapi.mjs';
import { mcpCardPath, mcpCardType, mcpServerInfo } from '../src/mcp-card.mjs';

const skillNames = ['pesquisar-projetos-do-portfolio', 'referenciar-projetos-do-portfolio'];
const skillsPath = '.well-known/agent-skills/';
const json = (value) => JSON.stringify(value, null, 2) + '\n';

export async function generatedDiscovery() {
  const skills = await Promise.all(skillNames.map(async (name) => {
    const path = `${skillsPath}${name}/SKILL.md`;
    const artifact = await readFile(new URL('../public/' + path, import.meta.url));
    const header = /^---\r?\nname: ([a-z0-9-]+)\r?\ndescription: ([^\r\n]+)\r?\n---/.exec(artifact.toString('utf8'));
    if (header?.[1] !== name) throw new Error('Frontmatter inválido em ' + path);
    return {
      name, type: 'skill-md', description: header[2], url: origin + '/' + path,
      digest: 'sha256:' + createHash('sha256').update(artifact).digest('hex'),
    };
  }));
  const host = new URL(origin).hostname;
  const publisher = 'urn:air:' + host + ':';
  return [
    ['robots.txt', [
      'User-agent: *',
      'Allow: /',
      'Content-Signal: ai-train=no, search=yes, ai-input=yes',
      '',
      'Sitemap: ' + origin + '/sitemap.xml',
      'Agentmap: ' + origin + ardPath,
      '',
    ].join('\n')],
    ['.well-known/api-catalog', json({
      linkset: [{
        anchor: origin + '/api/projects',
        'service-desc': [{ href: origin + '/api/openapi.json', type: openapiType }],
        'service-doc': [{ href: origin + '/api', type: 'text/html' }],
      }],
    })],
    [skillsPath + 'index.json', json({
      $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json', skills,
    })],
    [legacyArdPath.slice(1), json({
      specVersion: '0.9',
      host: { displayName: 'Portefólio pessoal de Daniel Coelho', identifier: host, documentationUrl: origin + '/api' },
      entries: [
        {
          identifier: publisher + 'mcp:catalogo-de-projetos',
          displayName: mcpServerInfo.title + ' · MCP',
          type: mcpCardType,
          url: origin + mcpCardPath,
          representativeQueries: ['Pesquisa projetos públicos de finanças.', 'Que projetos usam Python?', 'Onde encontro a ficha do CryptoLab?'],
        },
        {
          identifier: publisher + 'api:catalogo-de-projetos',
          displayName: 'API do catálogo de projetos',
          type: openapiType,
          url: origin + '/api/openapi.json',
          representativeQueries: ['Que projetos exploram finanças?', 'Quais são as funcionalidades do CryptoLab?', 'Que aplicações têm acesso público?'],
        },
        {
          identifier: publisher + 'skill:' + skills[0].name,
          displayName: 'Pesquisar projetos do portefólio',
          type: 'application/agent-skills+md',
          url: skills[0].url,
          representativeQueries: ['Encontra os projetos de automação.', 'Lista as aplicações públicas do portefólio.'],
        },
        {
          identifier: publisher + 'skill:' + skills[1].name,
          displayName: 'Referenciar projetos do portefólio',
          type: 'application/agent-skills+md',
          url: skills[1].url,
          representativeQueries: ['Qual é a ligação oficial da ficha Essência?', 'Como referenciar a demonstração do Dashboard Finanças?'],
        },
      ],
    })],
  ];
}
