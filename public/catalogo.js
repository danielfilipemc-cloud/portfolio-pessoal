import { normalize, projectFilter } from './catalogue-search.mjs';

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
  const entries = Array.from(document.querySelectorAll('[data-project]'), (entry) => ({
    entry,
    area: entry.dataset.area,
    access: entry.dataset.access,
    text: normalize(entry.textContent),
  }));
  function filter() {
    const matches = projectFilter(search.value, area.value, availability.value);
    let visible = 0;
    for (const item of entries) {
      item.entry.hidden = !matches(item);
      if (!item.entry.hidden) visible += 1;
    }
    results.textContent = visible === 0 ? 'Nenhum projeto encontrado.'
      : visible === entries.length ? `${visible} projetos`
      : `${visible} de ${entries.length} projetos`;
  }
  filters.addEventListener('input', filter);
  filters.addEventListener('submit', (event) => {
    event.preventDefault();
    filter();
    if (event.agentInvoked && typeof event.respondWith === 'function') {
      const items = entries.filter(({ entry }) => !entry.hidden).map(({ entry }) => ({
        name: entry.querySelector('strong').textContent,
        url: entry.querySelector('a').href,
      }));
      event.respondWith(Promise.resolve({ count: items.length, items }));
    }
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

/* Local-only exhibits: no storage, external calls or personal data. */
const demoMoney = new Intl.NumberFormat('pt-PT',{style:'currency',currency:'EUR'});
const demoNum = input => Math.max(0,Math.min(Number(input.max)||100000,Number(input.value)||0));
for(const panel of document.querySelectorAll('[data-demo]')){
 const form=panel.querySelector('form'); const result=panel.querySelector('[data-result]'); let privateMode=false;
 function render(){
  if(panel.dataset.demo==='basket'){
   let a=0,b=0;for(const input of panel.querySelectorAll('[data-price-a]')){a+=demoNum(input)*Math.round(Number(input.dataset.priceA)*100);b+=demoNum(input)*Math.round(Number(input.dataset.priceB)*100)}
   panel.querySelector('[data-total-a]').textContent=demoMoney.format(a/100);panel.querySelector('[data-total-b]').textContent=demoMoney.format(b/100);panel.querySelector('[data-difference]').textContent=demoMoney.format(Math.abs(a-b)/100);result.textContent=a===b?'As duas lojas têm o mesmo total neste exemplo.':(a<b?'Loja A':'Loja B')+' é a mais económica neste exemplo.';
  }else if(panel.dataset.demo==='budget'){
   const income=demoNum(panel.querySelector('[data-income]')),spent=Array.from(panel.querySelectorAll('[data-expense]')).reduce((n,i)=>n+demoNum(i),0),balance=income-spent,ratio=income?spent/income*100:0;
   panel.querySelector('[data-spent]').textContent=privateMode?'••••':demoMoney.format(spent);panel.querySelector('[data-balance]').textContent=privateMode?'••••':demoMoney.format(balance);panel.querySelector('[data-rate]').textContent=privateMode?'••••':income?Math.round(balance/income*100)+'%':'—';panel.querySelector('[data-meter]').style.width=privateMode?'0%':Math.min(100,ratio)+'%';result.textContent=privateMode?'Resumo oculto. Os campos são dados fictícios.':income?Math.round(ratio)+'% do rendimento destinado a despesas.':'Sem rendimento: taxa de poupança indisponível.';
  }else{
   const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();const term=normalize(panel.querySelector('[data-library-search]').value.trim());let count=0;for(const item of panel.querySelectorAll('[data-library-item]')){item.hidden=!normalize(item.textContent).includes(term);if(!item.hidden)count++}result.textContent=count?count+' ideias de exemplo.':'Nenhuma ideia encontrada.';
  }
 }
 panel.addEventListener('input',render);if(form){form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('reset',()=>requestAnimationFrame(render))}const toggle=panel.querySelector('[data-privacy]');if(toggle)toggle.addEventListener('click',()=>{privateMode=!privateMode;toggle.setAttribute('aria-pressed',String(privateMode));toggle.textContent=privateMode?'Mostrar montantes':'Ocultar montantes';render()});render();
}
