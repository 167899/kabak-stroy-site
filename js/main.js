// ---------- header & FAB on scroll ----------
const header = document.querySelector('.header');
const fab = document.querySelector('.fab');
const onScroll = () => {
  header.classList.toggle('scrolled', scrollY > 20);
  fab.classList.toggle('show', scrollY > innerHeight * 0.8);
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- mobile menu ----------
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
burger.addEventListener('click', () => {
  burger.classList.toggle('open');
  nav.classList.toggle('open');
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  burger.classList.remove('open');
  nav.classList.remove('open');
}));

// ---------- reveal on scroll ----------
const revealTargets = document.querySelectorAll(
  '.section__head, .service, .gallery__item, .onsite figure, .steps li, .calc__card, .about__media, .about__text, .insta__grid a, .review, .faq details, .lead'
);
revealTargets.forEach(el => el.classList.add('reveal'));
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, { threshold: 0.12 });
revealTargets.forEach(el => io.observe(el));

// ---------- counters ----------
document.querySelectorAll('[data-count]').forEach(el => {
  const target = +el.dataset.count;
  const t0 = performance.now();
  const step = now => {
    const p = Math.min(Math.max((now - t0) / 1400, 0), 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});

// ---------- calculator (demo rates, UAH per m²) ----------
const RATES = { 1: 4500, 2: 6500, 3: 9500 };
const DESIGN_PER_M2 = 600;
const EXTRA_BATH = 45000;
const MATERIALS_K = 0.6;

const area = document.getElementById('area');
const areaOut = document.getElementById('areaOut');
const totalEl = document.getElementById('total');
const termEl = document.getElementById('term');
const fmt = n => new Intl.NumberFormat('uk-UA').format(Math.round(n / 1000) * 1000) + ' ₴';

function calc() {
  const a = +area.value;
  const pack = +document.querySelector('input[name="pack"]:checked').value;
  let sum = a * RATES[pack];
  if (document.getElementById('optMat').checked) sum *= 1 + MATERIALS_K;
  if (document.getElementById('optDesign').checked) sum += a * DESIGN_PER_M2;
  if (document.getElementById('optBath').checked) sum += EXTRA_BATH;
  areaOut.textContent = a;
  area.style.setProperty("--fill", ((a - area.min) / (area.max - area.min)) * 100 + "%");
  totalEl.textContent = 'від ' + fmt(sum);
  const months = Math.max(1.5, a / 25 + pack * 0.4);
  termEl.textContent = 'Термін: ~' + (Math.round(months * 2) / 2).toString().replace('.', ',') + ' міс.';
}
document.getElementById('calcForm').addEventListener('input', calc);
calc();

// ---------- lead form (demo) ----------
document.getElementById('leadForm').addEventListener('submit', e => {
  e.preventDefault();
  e.target.classList.add('sent');
});

// ---------- lightbox ----------
const lb = document.getElementById('lightbox');
const lbImg = lb.querySelector('img');
const items = [...document.querySelectorAll('#gallery .gallery__item')];
let cur = 0;
const show = i => { cur = (i + items.length) % items.length; lbImg.src = items[cur].href; lbImg.alt = items[cur].querySelector('img').alt; };
items.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); show(i); lb.hidden = false; }));
lb.querySelector('.lightbox__close').onclick = () => (lb.hidden = true);
lb.querySelector('.lightbox__prev').onclick = () => show(cur - 1);
lb.querySelector('.lightbox__next').onclick = () => show(cur + 1);
lb.addEventListener('click', e => { if (e.target === lb) lb.hidden = true; });
addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') lb.hidden = true;
  if (e.key === 'ArrowLeft') show(cur - 1);
  if (e.key === 'ArrowRight') show(cur + 1);
});

// ---------- reviews carousel ----------
const track = document.getElementById('reviewsTrack');
if (track) {
  const go = dir => {
    const card = track.querySelector('.review');
    const stepW = card.offsetWidth + parseFloat(getComputedStyle(track).columnGap);
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 5;
    if (dir > 0 && atEnd) track.scrollTo({ left: 0 });
    else if (dir < 0 && track.scrollLeft <= 5) track.scrollTo({ left: track.scrollWidth });
    else track.scrollBy({ left: dir * stepW });
  };
  document.querySelectorAll('.reviews__btn').forEach(b => b.addEventListener('click', () => go(+b.dataset.dir)));
  let auto = setInterval(() => go(1), 6000);
  track.addEventListener('pointerenter', () => clearInterval(auto));
  track.addEventListener('pointerleave', () => { clearInterval(auto); auto = setInterval(() => go(1), 6000); });

  // перетаскивание мышкой
  let drag = null;
  track.addEventListener('mousedown', e => {
    drag = { x: e.pageX, left: track.scrollLeft, moved: false };
    track.style.scrollSnapType = 'none'; track.style.scrollBehavior = 'auto'; track.style.cursor = 'grabbing';
  });
  addEventListener('mousemove', e => {
    if (!drag) return;
    const dx = e.pageX - drag.x;
    drag.dx = dx;
    if (Math.abs(dx) > 3) drag.moved = true;
    track.scrollLeft = drag.left - dx;
  });
  addEventListener('mouseup', () => {
    if (!drag) return;
    const dx = drag.dx || 0;
    drag = null; track.style.cursor = '';
    const card = track.querySelector('.review');
    const stepW = card.offsetWidth + parseFloat(getComputedStyle(track).columnGap);
    track.style.scrollBehavior = '';
    const pos = track.scrollLeft / stepW;
    const idx = Math.abs(dx) > 50 ? (dx < 0 ? Math.ceil(pos) : Math.floor(pos)) : Math.round(pos);
    track.scrollTo({ left: idx * stepW });
    setTimeout(() => (track.style.scrollSnapType = ''), 500);
  });
  track.addEventListener('dragstart', e => e.preventDefault());
}
