export function normalize(value) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-PT');
}

export function projectFilter(query, area, access) {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  return (project) => (!area || project.area === area)
    && (!access || project.access === access)
    && terms.every((term) => project.text.includes(term));
}
