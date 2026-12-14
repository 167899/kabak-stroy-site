// Kabak Stroy — демо 5. Невеликі незалежні модулі: шапка, меню, виноски, каруселі, калькулятор, заявка.

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// ---------- шапка й мобільна панель дій ----------
const header = $('.header');
const dock = $('#dock');
const hero = $('.hero');
function onScroll() {
  header.classList.toggle('is-scrolled', scrollY > 8);
  dock.classList.toggle('is-shown', scrollY > hero.offsetHeight * 0.6);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// панель не дублює форму, коли контакти вже на екрані
new IntersectionObserver(([e]) => dock.classList.toggle('is-hidden', e.isIntersecting))
  .observe(document.getElementById('contacts'));

// ---------- меню ----------
const burger = $('#burger');
const nav = $('#nav');
function setMenu(open) {
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
  nav.classList.toggle('is-open', open);
}
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
$$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));

// ---------- виноски на рендері ----------
const PINS = [
  { title: 'Освітлення й електрика', text: 'Розводимо світло під меблі ще на чорновому етапі: кожен світильник стоїть там, де його намалював дизайнер.' },
  { title: 'Острів з каменю', text: 'Точні заміри під стільницю, вирізи під варильну поверхню й виводи комунікацій у підлозі під острів.' },
  { title: 'Підлога з дуба', text: 'Вирівнюємо стяжку під паркет, кладемо підлогу без порогів між кухнею і вітальнею.' },
  { title: 'Стінові панелі й дзеркала', text: 'Приховані двері та дзеркальні панелі в одну площину зі стіною: геометрію виводимо до міліметра.' },
];
const pins = $$('.pin');
function showPin(i) {
  pins.forEach((p, n) => p.classList.toggle('is-active', n === i));
  pins.forEach((p, n) => p.setAttribute('aria-pressed', String(n === i)));
  $('#planNum').textContent = i + 1;
  $('#planTitle').textContent = PINS[i].title;
  $('#planText').textContent = PINS[i].text;
}
pins.forEach(p => p.addEventListener('click', () => showPin(+p.dataset.pin)));
showPin(0);

// ---------- каруселі: кнопки гортають на ширину видимої області ----------
$$('.arrows').forEach(group => {
  const track = document.getElementById(group.dataset.for);
  $$('button', group).forEach(btn => btn.addEventListener('click', () => {
    track.scrollBy({ left: +btn.dataset.dir * track.clientWidth * 0.8, behavior: 'smooth' });
  }));
});

// ---------- калькулятор (демо-тарифи, грн за м² робіт) ----------
const PACKS = {
  basic:   { rate: 4500, weeksPerM2: 0.12 },
  comfort: { rate: 6500, weeksPerM2: 0.16 },
  design:  { rate: 9500, weeksPerM2: 0.20 },
};
const BASE_WEEKS = 6;
const calcForm = $('#calc');
const area = $('#area');
const money = n => new Intl.NumberFormat('uk-UA').format(Math.round(n / 1000) * 1000) + ' ₴';

function updateCalc() {
  const m2 = +area.value;
  const pack = PACKS[calcForm.elements.pack.value];
  $('#areaOut').textContent = m2;
  area.style.setProperty('--fill', ((m2 - area.min) / (area.max - area.min)) * 100 + '%');
  $('#total').textContent = money(m2 * pack.rate);
  $('#term').textContent = `Термін близько ${Math.round(BASE_WEEKS + m2 * pack.weeksPerM2)} тижнів`;
}
calcForm.addEventListener('input', updateCalc);
updateCalc();

// ---------- заявка (демо: нікуди не надсилається) ----------
const lead = $('#lead');
const leadMsg = $('#leadMsg');
lead.addEventListener('submit', e => {
  e.preventDefault();
  const missing = ['name', 'phone'].filter(name => !lead.elements[name].value.trim());
  ['name', 'phone'].forEach(name => lead.elements[name].setAttribute('aria-invalid', String(missing.includes(name))));
  if (missing.length) {
    leadMsg.className = 'lead__msg is-error';
    leadMsg.textContent = 'Вкажіть ім’я та телефон, щоб ми могли передзвонити.';
    lead.elements[missing[0]].focus();
    return;
  }
  leadMsg.className = 'lead__msg is-ok';
  leadMsg.textContent = 'Заявку надіслано. Передзвонимо протягом дня. (Демо: дані нікуди не передаються.)';
  lead.reset();
});
