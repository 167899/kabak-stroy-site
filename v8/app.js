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
const covering = new Set();
const io = new IntersectionObserver(entries => {
  entries.forEach(e => e.isIntersecting ? covering.add(e.target) : covering.delete(e.target));
  dock.classList.toggle('is-hidden', covering.size > 0);
});
['#calc', '#contacts'].forEach(id => io.observe($(id)));

// ---------- стрілки каруселей ----------
$$('.arrows').forEach(group => {
  const track = document.getElementById(group.dataset.for);
  $$('button', group).forEach(b => b.addEventListener('click', () =>
    track.scrollBy({ left: +b.dataset.dir * track.clientWidth * 0.8, behavior: 'smooth' })));
});
