import { access as accessLabels, featured, projects } from '../projects.mjs';
import { demonstrations, families, homeCopy, milestones, origin, repository } from '../site-content.mjs';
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
  bullet(featured.map((slug) => `${projectLink(slug)} — ${escape(bySlug.get(slug).summary)}`)),
  '## Todos os projetos',
  bullet(projects.map(({ slug, area, access, summary }) => (
    `${projectLink(slug)} — ${escape(summary)} · ${area} · ${accessLabels[access]}`
  ))),
  '## Ideias em ação',
  homeCopy.demonstrations,
  bullet(Object.entries(demonstrations).map(([slug, demo]) => (
    link(`${bySlug.get(slug).name} — ${demo.link}`, `${origin}/${slug}#demo-title`)
  ))),
  '## Um laboratório de ideias',
  homeCopy.ecosystem,
  ...families.map(([label, description, slugs]) => (
    `### ${label}\n\n${escape(description)}\n\n${bullet(slugs.map(projectLink))}`
  )),
  `O ${projectLink('cryptolab')} foi recuperado como módulo do ${projectLink('quantfolio')}, com interface própria. O ${projectLink('cryptoshield')} é uma aplicação distinta, dedicada ao risco.`,
  '## Construir, recuperar, partilhar',
  homeCopy.archive,
  bullet(milestones.map(([date, , name, description]) => `${date} — **${escape(name)}**. ${escape(description)}`)),
  '## Sobre mim',
  ...homeCopy.bio,
  `${link('Código do portefólio', repository)} · ${link('API do catálogo', `${origin}/api`)}`,
);

export function projectMarkdown(project) {
  const item = projectDetail(project);
  return sections(
    '# ' + escape(item.name),
    escape(item.summary),
    bullet([
      `**Área** — ${item.area}`,
      `**Acesso** — ${item.accessLabel}`,
      ...(item.link ? [link(item.link.label, item.link.url)] : []),
    ]),
    item.image && `!${link(item.image.alt, item.image.url)}\n\n${escape(item.image.caption)}`,
    '## Sobre o projeto',
    escape(item.description),
    '## Funcionalidades',
    bullet(item.features.map(escape)),
    '## O que foi recuperado',
    escape(item.evidence),
    item.related && `## Projetos relacionados\n\n${bullet(item.related.map((entry) => link(entry.label, entry.url)))}`,
    item.demonstration && sections(
      '## ' + escape(item.demonstration.title),
      escape(item.demonstration.description),
      link('Abrir demonstração interativa', item.demonstration.url),
    ).trimEnd(),
    link('Voltar aos projetos', `${origin}/#catalogo`),
  );
}
