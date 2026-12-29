// Kabak Stroy, v8 — рядок вибору кольорів над шапкою. Лише для підбору:
// коли тему обрано, перенести її змінні з themes.css у base.css і прибрати themes.js та themes.css.
(() => {
  const THEMES = [
    { id: 'emerald', name: 'Смарагд', mood: 'статус і довіра', dots: ['#01271c', '#f2b33d'] },
    { id: 'orange', name: 'Помаранч', mood: 'дія, більше дзвінків', dots: ['#1d2024', '#ff7d1f'] },
    { id: 'rozetka', name: 'Rozetka', mood: 'чорний, білий, зелений', dots: ['#221f1f', '#00a046'] },
    { id: 'comfy', name: 'Comfy', mood: 'зелений і помаранчевий', dots: ['#43b02a', '#fc5e0f'] },
    { id: 'prom', name: 'Prom', mood: 'білий і фіолетовий', dots: ['#ffffff', '#7b04df'] },
    { id: 'epicentr', name: 'Епіцентр', mood: 'синій і жовтий', dots: ['#1061c1', '#fdec04'] },
    { id: 'amazon', name: 'Amazon', mood: 'темно-синій і помаранчевий', dots: ['#131921', '#ff9900'] },
    { id: 'walmart', name: 'Walmart', mood: 'синій з жовтою іскрою', dots: ['#0053e2', '#ffc220'] },
    { id: 'olx', name: 'OLX', mood: 'темна хвоя й бірюза', dots: ['#02282c', '#23e5db'] },
    { id: 'mono', name: 'Monobank', mood: 'чорний і кораловий', dots: ['#161616', '#fa5255'] },
    { id: 'nova', name: 'Нова пошта', mood: 'білий і червоний', dots: ['#ffffff', '#da291c'] },
    { id: 'apple', name: 'Apple', mood: 'дорогий мінімалізм', dots: ['#f5f5f7', '#0071e3'] },
  ];
  const KEY = 'kabak-theme';
  const root = document.documentElement;
  const find = id => THEMES.find(t => t.id === id) ?? THEMES[0];

  // до першого малювання сторінки, щоб кольори не блимали
  let current = find(localStorage.getItem(KEY));
  root.dataset.theme = current.id;

  document.addEventListener('DOMContentLoaded', () => {
    const bar = document.createElement('div');
    bar.className = 'themes';
    bar.innerHTML = `<div class="wrap themes__in" role="group" aria-label="Кольори сайту">${THEMES.map(t =>
      `<button type="button" data-id="${t.id}" aria-label="${t.name}: ${t.mood}"><i style="background: linear-gradient(135deg, ${t.dots[0]} 50%, ${t.dots[1]} 50%)"></i><span>${t.name}</span></button>`).join('')}<p aria-live="polite"><b></b><span></span></p></div>`;
    document.querySelector('.top').prepend(bar);

    const show = theme => {
      current = theme;
      root.dataset.theme = theme.id;
      bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === theme.id)));
      bar.querySelector('p b').textContent = theme.name;
      bar.querySelector('p span').textContent = theme.mood;
      document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.querySelector('.top')).getPropertyValue('--bg').trim();
    };
    bar.addEventListener('click', e => {
      const button = e.target.closest('button');
      if (!button) return;
      show(find(button.dataset.id));
      centre(matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
      localStorage.setItem(KEY, current.id);
    });
    // обраний колір їде на середину видимої частини рядка (праворуч її закриває назва): видно, що є ще кольори з обох боків
    const row = bar.firstElementChild, name = bar.querySelector('p');
    const centre = behavior => {
      const dot = bar.querySelector('[aria-pressed="true"]').getBoundingClientRect(), box = row.getBoundingClientRect();
      const visible = box.width - name.offsetWidth;
      row.scrollTo({ left: row.scrollLeft + dot.left + dot.width / 2 - box.left - visible / 2, behavior });
    };
    show(current);
    centre('instant');
  });
})();
