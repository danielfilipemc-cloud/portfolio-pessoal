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

/* Progressive visual catalogue. Only genuine recovered media is shown as imagery. */
if (filters) {
  const list = document.querySelector('.list');
  const results = document.querySelector('#results');
  const entries = Array.from(list.querySelectorAll('[data-project]'));
  const media = {"cabaz-certeiro":["cabaz-home.webp","image"],"cryptolab":["cryptolab.webp","image"],"dashboard-financas":["dashboard-financas.webp","image"],"desconhecida":["desconhecida-home.webp","image"],"essencia":["essencia-mapa.webp","image"],"sentinel":["sentinel-symbol.svg","logo"],"aura":["aura-symbol.svg","logo"],"nutritrack":["nutritrack-icon.png","logo"]};
  const marks = {"gps-dashboard":"GPS","onde-hub":"OH","cryptoshield":"CS","clip-farm":"CF","quantfolio":"QF","imocrm":"iCRM","discord-bot":"DB","resumo-matinal-cloud":"RM"};
  const toolbar = document.createElement('div');
  toolbar.className = 'catalogue-toolbar';
  const switcher = document.createElement('div');
  switcher.className = 'view-switch';
  switcher.setAttribute('role','group');
  switcher.setAttribute('aria-label','Apresentação do catálogo');
  const buttons = ['grid','list'].map((mode) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = mode === 'grid' ? 'Galeria' : 'Lista';
    button.addEventListener('click', () => setView(mode));
    switcher.append(button);
    return button;
  });
  function setView(mode) {
    list.dataset.view = mode;
    buttons.forEach((button,index) => button.setAttribute('aria-pressed',String(mode === ['grid','list'][index])));
    try { localStorage.setItem('dc-view',mode); } catch {}
  }
  for (const item of entries) {
    const link = item.querySelector('.entry');
    const slug = link.getAttribute('href').split('/').filter(Boolean).pop();
    const preview = document.createElement('span');
    preview.className = 'entry-preview';
    preview.setAttribute('aria-hidden','true');
    if (media[slug]) {
      const [file,kind] = media[slug];
      preview.dataset.kind = kind;
      const image = document.createElement('img');
      image.src = '/assets/' + file;
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      preview.append(image);
    } else {
      preview.dataset.kind = 'graphic';
      const mark = document.createElement('strong');
      mark.textContent = marks[slug] || 'DC';
      const caption = document.createElement('small');
      caption.textContent = 'Identificação gráfica';
      preview.append(mark,caption);
    }
    link.prepend(preview);
  }
  results.before(toolbar);
  toolbar.append(results,switcher);
  let mode = 'grid';
  try { if (localStorage.getItem('dc-view') === 'list') mode = 'list'; } catch {}
  setView(mode);
}
