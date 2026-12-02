const root = document.documentElement;
const theme = document.querySelector('#theme');
const preference = matchMedia('(prefers-color-scheme: dark)');
let savedTheme;
try {
  savedTheme = localStorage.getItem('dc-theme');
} catch {}

function showTheme(value) {
  root.dataset.theme = value;
  theme.setAttribute('aria-pressed', String(value === 'dark'));
}

showTheme(savedTheme === 'light' || savedTheme === 'dark'
  ? savedTheme
  : preference.matches ? 'dark' : 'light');

theme.hidden = false;
theme.addEventListener('click', () => {
  savedTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  showTheme(savedTheme);
  try {
    localStorage.setItem('dc-theme', savedTheme);
  } catch {}
});
preference.addEventListener('change', ({ matches }) => {
  if (savedTheme !== 'dark' && savedTheme !== 'light') showTheme(matches ? 'dark' : 'light');
});

const filters = document.querySelector('.filters');
if (filters) {
  const search = document.querySelector('#search');
  const area = document.querySelector('#area');
  const availability = document.querySelector('#availability');
  const results = document.querySelector('#results');
  const normalize = (value) => value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-PT');
  const entries = Array.from(document.querySelectorAll('[data-project]'), (entry) => ({
    entry,
    text: normalize(entry.textContent),
  }));
  function filter() {
    const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const { entry, text } of entries) {
      const byText = terms.every((term) => text.includes(term));
      const byArea = !area.value || entry.dataset.area === area.value;
      const byAccess = !availability.value || entry.dataset.access === availability.value;
      entry.hidden = !(byText && byArea && byAccess);
      if (!entry.hidden) visible += 1;
    }
    results.textContent = visible === 0 ? 'Nenhum projeto encontrado.'
      : visible === entries.length ? `${visible} projetos`
      : `${visible} de ${entries.length} projetos`;
  }
  filters.addEventListener('input', filter);
  filters.addEventListener('submit', (event) => {
    event.preventDefault();
    filter();
  });
  filters.addEventListener('reset', () => {
    requestAnimationFrame(() => {
      filter();
      search.focus();
    });
  });
  filters.hidden = false;
  results.hidden = false;
  filter();
}
