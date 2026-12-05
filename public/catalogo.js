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
  const status = document.querySelector('#project-status');
  const results = document.querySelector('#results');
  const entries = Array.from(document.querySelectorAll('[data-project]'), (entry) => ({
    entry,
    area: entry.dataset.area,
    access: entry.dataset.access,
    status: entry.dataset.status,
    text: normalize(entry.textContent),
  }));
  function filter() {
    const matches = projectFilter(search.value, area.value, availability.value, status.value);
    let visible = 0;
    for (const item of entries) {
      item.entry.hidden = !matches(item);
      if (!item.entry.hidden) visible += 1;
    }
    for (const group of document.querySelectorAll('[data-project-group]')) {
      group.hidden = !Array.from(group.querySelectorAll('[data-project]')).some(item => !item.hidden);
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
        status: entry.dataset.status,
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

/* Native disclosure and optional clipboard enhancement. */
const aiGuide = document.querySelector('#explorar-ia');
if (aiGuide) {
  document.querySelector('[data-open-ai]')?.addEventListener('click', () => { aiGuide.open = true; });
  if (location.hash === '#explorar-ia') aiGuide.open = true;
  const address = aiGuide.querySelector('#mcp-address');
  const copy = aiGuide.querySelector('[data-copy-mcp]');
  const status = aiGuide.querySelector('[data-copy-status]');
  if (navigator.clipboard?.writeText) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(address.value); status.textContent = 'Endereço copiado.'; }
      catch { address.focus(); address.select(); status.textContent = 'Seleciona e copia o endereço manualmente.'; }
    });
  }
}

/* Accessible gallery viewer; ordinary image links remain usable without JavaScript. */
if (typeof HTMLDialogElement !== 'undefined') {
  const links = Array.from(document.querySelectorAll('.case-media a[href^="/assets/"], .gallery-item a[href^="/assets/"]')).filter(link => link.querySelector('img'));
  links.forEach((link, initial) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const dialog = document.createElement('dialog');
    if (typeof dialog.showModal !== 'function') return;
    dialog.className = 'capture-viewer';
    dialog.setAttribute('aria-label', 'Galeria de capturas do projeto');
    const header = document.createElement('header');
    const title = document.createElement('strong'); title.textContent = 'Capturas do projeto';
    const controls = document.createElement('div'); controls.className = 'viewer-controls';
    function button(label) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; return b; }
    const previous = button('Anterior'), next = button('Seguinte'), close = button('Fechar');
    const count = document.createElement('span'); count.className = 'viewer-count'; count.setAttribute('aria-live', 'polite');
    const image = document.createElement('img'), caption = document.createElement('p');
    caption.setAttribute('aria-live', 'polite');
    if (links.length > 1) controls.append(previous, count, next);
    controls.append(close); header.append(title, controls); dialog.append(header, image, caption);
    let current = initial;
    function render() {
      const active = links[current], source = active.querySelector('img');
      image.src = active.href; image.alt = source.alt;
      caption.textContent = active.closest('figure')?.querySelector('figcaption')?.textContent || source.alt;
      count.textContent = (current + 1) + ' / ' + links.length;
      const focused = document.activeElement;
      previous.disabled = current === 0; next.disabled = current === links.length - 1;
      if (focused === previous && previous.disabled) next.focus();
      if (focused === next && next.disabled) previous.focus();
    }
    function step(delta) { const target = current + delta; if (target >= 0 && target < links.length) { current = target; render(); } }
    previous.addEventListener('click', () => step(-1)); next.addEventListener('click', () => step(1));
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); } });
    dialog.addEventListener('close', () => { dialog.remove(); link.focus(); }, { once: true });
    render(); document.body.append(dialog);
    try { dialog.showModal(); event.preventDefault(); close.focus(); } catch { dialog.remove(); }
  }));
}

/* Preserve existing demo links when examples are collapsed by default. */
function revealDemo() {
  if (location.hash !== '#demo-title') return;
  const disclosure = document.getElementById('demo-title');
  if (disclosure instanceof HTMLDetailsElement) disclosure.open = true;
}
revealDemo(); window.addEventListener('hashchange', revealDemo);
