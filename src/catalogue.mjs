import { access as accessLabels, status as statusLabels, projects } from '../projects.mjs';
import { origin, demonstrations } from '../site-content.mjs';
import { normalize, projectFilter } from '../public/catalogue-search.mjs';

export const bySlug = new Map(projects.map((project) => [project.slug, project]));
export const areas = [...new Set(projects.map((project) => project.area))]
  .sort((left, right) => left.localeCompare(right, 'pt'));
export const accesses = Object.keys(accessLabels);
export const statuses = Object.keys(statusLabels);
export const maxQueryLength = 120;
export const slugPattern = '^[a-z0-9]+(?:-[a-z0-9]+)*$';

function summary({ slug, name, area, access, status, summary: description }) {
  return { slug, name, area, access, accessLabel: accessLabels[access], status, statusLabel: statusLabels[status], summary: description, url: `${origin}/${slug}` };
}

const searchIndex = projects.map((project) => ({
  ...summary(project),
  text: normalize([project.name, project.summary, project.area, accessLabels[project.access], statusLabels[project.status]].join(' ')),
}));

export function listProjects(query, area, access, technology, status) {
  const matches = projectFilter(query, area, access, status);
  const technologyKey = technology && normalize(technology);
  const items = searchIndex.filter((item) => matches(item) && (!technologyKey
    || bySlug.get(item.slug).technologies?.items.some((name) => normalize(name) === technologyKey)))
    .map(({ text, ...item }) => item);
  return { count: items.length, items, filters: { areas, accesses: accessLabels, statuses: statusLabels } };
}

export function listTechnologies(query) {
  const matches = projectFilter(query);
  const indexed = new Map();
  for (const project of projects) {
    if (!project.technologies) continue;
    for (const name of project.technologies.items) {
      if (!matches({ text: normalize(name) })) continue;
      if (!indexed.has(name)) indexed.set(name, { name, projects: [] });
      indexed.get(name).projects.push({
        slug: project.slug,
        name: project.name,
        url: `${origin}/${project.slug}`,
        source: new URL(project.technologies.source, origin).href,
      });
    }
  }
  const items = [...indexed.values()].sort((left, right) => left.name.localeCompare(right.name, 'pt'));
  return { count: items.length, items };
}

export function projectDetail(project) {
  const { body, features, evidence, link, related, image, slug, technologies } = project;
  const demo = demonstrations[slug];
  return {
    ...summary(project), description: body, features, evidence,
    ...(link && { link: { label: link.label, url: link.url } }),
    ...(related && { related: related.map(({ slug, label }) => ({ slug, label, url: `${origin}/${slug}` })) }),
    ...(image && { image: { url: `${origin}/assets/${image.file}`, alt: image.alt, caption: image.caption } }),
    ...(demo && { demonstration: { title: demo.title, description: demo.description, url: `${origin}/${slug}#demo-title` } }),
    ...(technologies && { technologies: { items: technologies.items, source: new URL(technologies.source, origin).href } }),
  };
}
