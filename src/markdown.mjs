import { technicalNotes } from '../technical-notes.mjs';
import { caseNotes } from '../case-notes.mjs';
import { access as accessLabels, status as statusLabels, featured } from '../projects.mjs';
import { aiGuide, families, homeCopy, origin, repository, workMethod, projectValue, toolkit } from '../site-content.mjs';
import { bySlug, projectDetail } from './catalogue.mjs';

const escape = (text) => text.replace(/[\\`*_[\]<>|]/g, '\\$&');
const link = (text, url) => `[${escape(text)}](<${url}>)`;
const projectLink = (slug) => link(bySlug.get(slug).name, `${origin}/${slug}`);
const bullet = (values) => values.map((value) => '- ' + value).join('\n');
const sections = (...content) => content.filter(Boolean).join('\n\n') + '\n';

export const homeMarkdown = sections(
  '# Daniel Coelho',
  'Portefólio pessoal · Portugal',
  `**${homeCopy.lead}** ${homeCopy.intro}`,
  '## Em destaque',
  homeCopy.highlights,
  bullet(featured.map((slug) => `${projectLink(slug)} — ${escape(projectValue[slug] || bySlug.get(slug).summary)}`)),
  '## Todos os projetos',
  ...families.map(([label, , slugs]) => `### ${label}\n\n${bullet(slugs.map(slug => { const item = bySlug.get(slug); return `${projectLink(slug)} — ${escape(item.summary)} · ${accessLabels[item.access]} · ${statusLabels[item.status]}`; }))}`),
  '## Sobre mim',
  ...homeCopy.bio,
  '### Tecnologias e ferramentas',
  bullet(toolkit.map(escape)),
  '### ' + aiGuide.heading,
  aiGuide.intro,
  bullet(aiGuide.questions),
  `${aiGuide.label}: ${origin}/mcp`,
  link('Como funciona', `${origin}/api#mcp`),
  link('API do catálogo', `${origin}/api`),
);

export function projectMarkdown(project) {
  const item = projectDetail(project);
  const note = caseNotes[project.slug];
  const technical = technicalNotes[project.slug];
  return sections(
    '# ' + escape(item.name),
    escape(projectValue[project.slug] || item.summary),
    bullet([
      `**Área** — ${item.area}`,
      `**Acesso** — ${item.accessLabel}`,
      `**Estado** — ${item.statusLabel}`,
      ...(item.link ? [link(item.link.label, item.link.url)] : []),
    ]),
    item.image && `!${link(item.image.alt, item.image.url)}\n\n${escape(item.image.caption)}`,
    '## O que faz',
    escape(item.description),
    note && sections('## Do problema à solução', escape(note.question), '**Abordagem** — ' + escape(note.approach), '**Decisão de produto** — ' + escape(note.decision), '**O papel da IA** — ' + escape(note.ai)).trimEnd(),
    '## Funcionalidades',
    bullet(item.features.map(escape)),
    '## Disponibilidade',
    escape(item.evidence),
    item.technologies && sections('## Tecnologias documentadas', bullet(item.technologies.items.map(escape))).trimEnd(),
    technical && sections('## Desenvolvimento e validação', '**Desafio técnico** — ' + escape(technical.challenge), '**Evidência de desenvolvimento** — ' + escape(technical.proof), '**Estado e limites** — ' + escape(technical.limit)).trimEnd(),
    item.related && `## Projetos relacionados\n\n${bullet(item.related.map((entry) => link(entry.label, entry.url)))}`,
    item.demonstration && sections(
      '## ' + escape(item.demonstration.title),
      escape(item.demonstration.description),
      link('Abrir demonstração interativa', item.demonstration.url),
    ).trimEnd(),
    link('Voltar aos projetos', `${origin}/#catalogo`),
  );
}
