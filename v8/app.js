// Kabak Stroy, v8 — шапка/меню, нижня панель, стрілки каруселей. Калькулятор — окремо, у calc/.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ---------- меню ----------
const burger = $('#burger');
const menu = $('#menu');
function setMenu(open) {
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
  menu.classList.toggle('is-open', open);
}
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
$$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));

// ---------- нижня панель: після першого екрана, але не поверх калькулятора й контактів ----------
const dock = $('#dock');
const hero = $('.hero');
addEventListener('scroll', () => dock.classList.toggle('is-shown', scrollY > hero.offsetHeight * 0.7), { passive: true });
new IntersectionObserver(([e]) => hero.classList.toggle('is-away', !e.isIntersecting)).observe(hero);   // фото не рухається, коли його не видно

// ---------- цифри дораховують до свого значення, коли з'являються на екрані ----------
function countUp(el) {
  const final = el.textContent;
  const target = Number(final.replace(/\D/g, ''));
  const start = performance.now();
  const tick = now => {
    const left = 1 - Math.min(1, Math.max(0, now - start) / 1400);
    const n = Math.round(target * (1 - left ** 3));
    el.textContent = left ? String(n).replace(/\B(?=(\d{3})+$)/g, ' ') + (final.endsWith('+') ? '+' : '') : final;
    if (left) requestAnimationFrame(tick);
  };
  tick(start);
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const seen = new IntersectionObserver(entries => entries.filter(e => e.isIntersecting).forEach(e => {
    seen.unobserve(e.target);
    countUp(e.target);
  }));
  $$('.stats dd').forEach(el => seen.observe(el));
}

const covering = new Set();
const io = new IntersectionObserver(entries => {
  entries.forEach(e => e.isIntersecting ? covering.add(e.target) : covering.delete(e.target));
  dock.classList.toggle('is-hidden', covering.size > 0);
});
['#calc', '#contacts'].forEach(id => io.observe($(id)));

// ---------- «Догори»: після першого екрана; на телефоні лише коли гортають угору, щоб не закривати кнопки калькулятора ----------
const up = $('#up');
const phone = matchMedia('(max-width: 640px)');
let lastY = scrollY;
addEventListener('scroll', () => {
  const moved = scrollY - lastY;
  if (Math.abs(moved) < 8 && scrollY > innerHeight) return;   // дрібне тремтіння пальця не рахуємо
  up.classList.toggle('is-shown', scrollY > innerHeight && (!phone.matches || moved < 0));
  lastY = scrollY;
  tintUp();
}, { passive: true });
// стрілка без підкладки: беремо колір тексту того блоку, над яким вона зараз; над фото — біла
function tintUp() {
  const { left, top, width, height } = up.getBoundingClientRect();
  let el = document.elementsFromPoint(left + width / 2, top + height / 2).find(e => !up.contains(e));
  const photo = el?.matches('img, .tile, .price');
  up.classList.toggle('is-photo', Boolean(photo));
  while (el && getComputedStyle(el).backgroundColor === 'rgba(0, 0, 0, 0)') el = el.parentElement;
  up.style.color = photo || !el ? '' : getComputedStyle(el).color;
}
addEventListener('click', () => requestAnimationFrame(tintUp));   // змінили тему або розгорнули блок

// ---------- стрілки каруселей ----------
$$('.arrows').forEach(group => {
  const track = document.getElementById(group.dataset.for);
  $$('button', group).forEach(b => b.addEventListener('click', () =>
    track.scrollBy({ left: +b.dataset.dir * track.clientWidth * 0.8, behavior: 'smooth' })));
});
