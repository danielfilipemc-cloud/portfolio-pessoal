import { access as accessLabels, projects } from '../projects.mjs';
import { origin, demonstrations } from '../site-content.mjs';
import { normalize, projectFilter } from '../public/catalogue-search.mjs';

export const bySlug = new Map(projects.map((project) => [project.slug, project]));
export const areas = [...new Set(projects.map((project) => project.area))]
  .sort((left, right) => left.localeCompare(right, 'pt'));
export const accesses = Object.keys(accessLabels);
export const maxQueryLength = 120;
export const slugPattern = '^[a-z0-9]+(?:-[a-z0-9]+)*$';

function summary({ slug, name, area, access, summary: description }) {
  return { slug, name, area, access, accessLabel: accessLabels[access], summary: description, url: `${origin}/${slug}` };
}

const searchIndex = projects.map((project) => ({
  ...summary(project),
  text: normalize([project.name, project.summary, project.area, accessLabels[project.access]].join(' ')),
}));

export function listProjects(query, area, access) {
  const items = searchIndex.filter(projectFilter(query, area, access)).map(({ text, ...item }) => item);
  return { count: items.length, items, filters: { areas, accesses: accessLabels } };
}

export function projectDetail(project) {
  const { body, features, evidence, link, related, image, slug } = project;
  const demo = demonstrations[slug];
  return {
    ...summary(project), description: body, features, evidence,
    ...(link && { link: { label: link.label, url: link.url } }),
    ...(related && { related: related.map(({ slug, label }) => ({ slug, label, url: `${origin}/${slug}` })) }),
    ...(image && { image: { url: `${origin}/assets/${image.file}`, alt: image.alt, caption: image.caption } }),
    ...(demo && { demonstration: { title: demo.title, description: demo.description, url: `${origin}/${slug}#demo-title` } }),
  };
}
