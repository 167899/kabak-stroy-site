// Калькулятор на сторінці v8: три питання → сума. Математика — в engine.js, ціни й норми — в prices.js.
import { FLATS, BUNDLES, EXTRAS, CEILINGS, USD, PHONE } from './prices.js?v=20261229-0110-9';
import { estimate } from './engine.js?v=20261229-0110-9';

const $ = id => document.getElementById(id);
const nf = new Intl.NumberFormat('uk-UA');
const uah = n => `${nf.format(n)} ₴`;

const STEPS = [
  { key: 'flat', q: 'Яка у вас квартира?', wide: false,
    options: FLATS.map((f, i) => ({ value: i, label: f.label, hint: `≈ ${f.area} м²` })) },
  { key: 'state', q: 'Що в ній зараз?', wide: true, options: [
    { value: 'bare',  label: 'Голий бетон', hint: 'Новобудова без оздоблення' },
    { value: 'rough', label: 'Чорнові роботи готові', hint: 'Є штукатурка, електрика й труби' },
    { value: 'old',   label: 'Старий ремонт', hint: 'Хочу все оновити' },
  ] },
  { key: 'finish', q: 'Які стіни хочете?', wide: true, options: [
    { value: 'wallpaper', label: 'Шпалери' },
    { value: 'paint',     label: 'Фарбовані' },
    { value: 'unknown',   label: 'Ще не знаю', hint: 'Покажемо обидва варіанти' },
  ] },
];

let answers = {};
let step = 0;
let choice = {};                                   // увімкнені/вимкнені людиною пакети робіт
let extras = {};                                   // { design, furniture }: чи додані в суму
let changes = {};                                  // на скільки людина змінила кількість кнопками − і +
let ceiling = CEILINGS[0];
const furniture = { width: 0, height: ceiling.height };   // м, задає людина бігунками
let rate = USD.fallback;

// ---------- питання ----------
function ask(i, focus = true) {
  step = i;
  const s = STEPS[i];
  $('ask').hidden = false;
  markPath(0);
  $('res').hidden = true;
  $('question').textContent = s.q;
  $('back').hidden = i === 0;
  [...$('bar').children].forEach((b, n) => b.classList.toggle('is-on', n <= i));
  $('answers').className = `answers${s.wide ? ' answers--wide' : ''}`;
  $('answers').replaceChildren(...s.options.map(o => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = answers[s.key] === o.value ? 'is-picked' : '';
    b.innerHTML = `<b>${o.label}</b>${o.hint ? `<small>${o.hint}</small>` : ''}`;
    b.addEventListener('click', () => answer(s.key, o.value));
    return b;
  }));
  if (focus) $('question').focus({ preventScroll: true });
}

function answer(key, value) {
  answers[key] = value;
  if (key === 'flat') {
    $('area').value = FLATS[value].area;
  }
  if (step < STEPS.length - 1) return ask(step + 1);
  choice = {};
  changes = {};
  furniture.width = FLATS[answers.flat].furnitureWidth;
  ceiling = CEILINGS[0];
  furniture.height = ceiling.height;
  extras = {};
  $('own').open = false;
  $('ask').hidden = true;
  $('res').hidden = false;
  markPath(1);
  render();
  $('resTitle').focus({ preventScroll: true });
  // ціна й кнопка уточнення мають бути на екрані цілком
  const card = $('calcCard').getBoundingClientRect();
  if (card.top < 0 || card.bottom > innerHeight) $('calcCard').scrollIntoView();
}

// Кроки ліворуч від картки: де людина зараз
function markPath(current) {
  [...$('path').children].forEach((li, i) => {
    li.classList.toggle('is-done', i < current);
    li.classList.toggle('is-now', i === current);
  });
}

// ---------- відповідь ----------
function render() {
  const flat = FLATS[answers.flat];
  const area = +$('area').value;
  const params = { area, height: ceiling.height, rooms: flat.rooms, baths: flat.baths, state: answers.state, finish: answers.finish };
  const e = estimate(
    params,
    {
      choice, changes, rate,
      extras: {
        design: { on: extras.design, m2: area },
        furniture: { on: extras.furniture, m2: furniture.width * furniture.height },
      },
    },
  );
  const range = e.total ? `${nf.format(e.from)} – ${uah(e.to)}` : 'Оберіть роботи';

  const about = `${flat.title}, ${area} м², стелі ${ceiling.label}`;
  $('resTitle').textContent = about;
  ceilingButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(CEILINGS[i] === ceiling)));
  $('sum').textContent = range;
  const less = Math.round((estimate(params).total - e.total) / 1000) * 1000;
  $('less').textContent = less > 0 && e.total ? `Дешевше на ≈ ${uah(less)}` : 'Зніміть зайве, і ціна зменшиться';
  const added = e.extras.filter(x => x.on).map(x => x.name.toLowerCase());
  $('note').innerHTML = `Орієнтовно, за середніми цінами: роботи й чорнові матеріали${added.length ? ` + ${added.join(' + ')}` : ''}. <b>Окремо:</b> плитка, ламінат, шпалери чи фарба, двері, сантехніка, світильники.`;
  $('areaOut').textContent = `${area} м²`;
  paintFill($('area'));

  BUNDLES.forEach(({ id }) => {
    const absent = !e.bundles.some(b => b.id === id);
    rows[id].label.hidden = absent;
    if (absent && steppers[id]) steppers[id].box.hidden = true;
  });
  for (const b of e.bundles) {
    const countBelow = b.on && steppers[b.id];   // опис і кількість — у рядку з кнопками − і +
    paintRow(b.id, b, countBelow ? '' : describe(b, true), `≈ ${rounded(b.sum)}`);
    paintStepper(b, area);
  }
  const [design, cabinets] = e.extras;
  paintRow('design', design, `від $${nf.format(design.usd)} за проєкт на всю квартиру ${area} м²`, `від ${rounded(design.sum)}`);
  paintRow('furniture', cabinets, `середня ціна за якісні меблі: ${nf.format(cabinets.m2)} м² × $${EXTRAS.furniture.usdPerM2}`, `≈ ${rounded(cabinets.sum)}`);
  paintFurniture(cabinets.on);
  renderLinks(e, range, about);
}

const unitForm = new Intl.PluralRules('uk-UA');
const amount = ({ qty, unit }) => {
  const word = Array.isArray(unit) ? unit[{ one: 0, few: 1 }[unitForm.select(qty)] ?? 2] : unit;
  return `${qty}\u00a0${word}`;
};
const metres = n => `${nf.format(n)} м`;
function paintFill(range) {
  range.style.setProperty('--fill', `${(range.value - range.min) / (range.max - range.min) * 100}%`);
}

const rounded = n => uah(Math.round(n / 500) * 500);

// withCount — дописати загальну кількість (коли поруч немає кнопок − і +)
function describe(bundle, withCount) {
  const works = bundle.id === 'finish' && answers.finish === 'unknown'
    ? 'середня ціна двох варіантів'
    : bundle.works.map(w => (w.own ? `${w.name}: ${amount(w)}` : w.name)).join(', ');
  return withCount && bundle.unit ? `${works}: ${amount(bundle)}` : works;
}

// ---------- рядки з галочками: створюємо один раз, далі лише оновлюємо ----------
const rows = {};
function addRow(id, onChange) {
  const label = document.createElement('label');
  label.className = 'pick';
  label.innerHTML = '<input type="checkbox"><span><i></i><small></small></span><b></b>';
  const input = label.firstChild;
  let byPointer = false;
  label.addEventListener('pointerdown', () => { byPointer = true; });
  label.addEventListener('keydown', () => { byPointer = false; });
  input.addEventListener('change', () => {
    onChange(input.checked);
    render();
    if (byPointer) input.blur();   // рамка фокуса потрібна лише тим, хто ходить клавіатурою
  });
  $('bundles').append(label);
  rows[id] = { label, input, name: label.querySelector('i'), what: label.querySelector('small'), price: label.querySelector('b') };
}
function paintRow(id, { name, on }, what, price) {
  const r = rows[id];
  r.input.checked = on;
  r.name.textContent = name;
  r.what.textContent = what;
  r.price.textContent = price;
}

// Рядок з описом і кнопками − і +: за замовчуванням наш розрахунок, людина уточнює, якщо знає більше.
const steppers = {};
function addStepper({ id, name, count: { step } }) {
  const what = name.paint ?? name;
  const box = document.createElement('div');
  box.className = 'stepper';
  box.innerHTML = `<span></span><button type="button" aria-label="${what}: менше">−</button><output aria-live="polite"></output><button type="button" aria-label="${what}: більше">+</button>`;
  const [less, more] = box.querySelectorAll('button');
  const set = n => { changes[id] = Math.min(999, Math.max(1, n)) - steppers[id].base; render(); };
  // з кроком 5 рухаємось круглими числами: 56 → 60 → 65 або 56 → 55 → 50
  less.addEventListener('click', () => set((Math.ceil(steppers[id].value / step) - 1) * step));
  more.addEventListener('click', () => set((Math.floor(steppers[id].value / step) + 1) * step));
  $('bundles').append(box);
  steppers[id] = { box, what: box.querySelector('span'), out: box.querySelector('output'), value: 0, base: 0 };
}
function paintStepper(bundle, area) {
  const s = steppers[bundle.id];
  if (!s) return;
  s.value = bundle.qty;
  s.base = bundle.base;
  s.box.hidden = !bundle.on;
  s.what.textContent = bundle.base === area && bundle.qty < area ? 'частина квартири' : describe(bundle, false);
  s.out.textContent = amount(bundle);
}

BUNDLES.forEach(b => {
  addRow(b.id, on => { choice[b.id] = on; });
  if (b.count) addStepper(b);
});
Object.keys(EXTRAS).forEach(id => addRow(id, on => { extras[id] = on; }));

// Розмір меблів: ширина й висота бігунками, площу рахуємо самі.
const size = $('furnitureSize'), width = $('furnitureWidth'), height = $('furnitureHeight');
$('bundles').append(size);
width.addEventListener('input', () => { furniture.width = +width.value; render(); });
height.addEventListener('input', () => { furniture.height = +height.value; render(); });
const heightButtons = [...size.querySelectorAll('button')];
const presetHeight = b => +(ceiling.height - b.dataset.gap).toFixed(1);
heightButtons.forEach(b => b.addEventListener('click', () => { furniture.height = presetHeight(b); render(); }));

// ---------- висота стель ----------
const ceilingButtons = CEILINGS.map(c => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = c.label;
  b.addEventListener('click', () => {
    const preset = heightButtons.find(h => presetHeight(h) === furniture.height);   // «до стелі» лишається «до стелі»
    ceiling = c;
    furniture.height = preset ? presetHeight(preset) : Math.min(furniture.height, c.height);
    render();
  });
  $('ceilings').append(b);
  return b;
});

function paintFurniture(on) {
  size.hidden = !on;
  width.value = furniture.width;
  height.max = ceiling.height;
  height.value = furniture.height;
  [width, height].forEach(paintFill);
  $('furnitureWidthOut').textContent = metres(furniture.width);
  $('furnitureHeightOut').textContent = metres(furniture.height);
  heightButtons.forEach(b => b.setAttribute('aria-pressed', String(presetHeight(b) === furniture.height)));
}


// ---------- курс долара ----------
fetch(USD.url)
  .then(r => r.json())
  .then(([usd]) => {
    if (!(usd?.rate > 0)) return;
    rate = usd.rate;
    if (!$('res').hidden) render();
  })
  .catch(() => {});   // НБУ недоступний: рахуємо за запасним курсом

function renderLinks(e, range, about) {
  const label = key => STEPS.find(s => s.key === key).options.find(o => o.value === answers[key]).label;
  const text = [
    'Добрий день! Хочу записатися на безкоштовний огляд.',
    about,
    `Зараз: ${label('state').toLowerCase()}. Стіни: ${label('finish').toLowerCase()}`,
    `Розрахунок на сайті: ${range}`,
    `У розрахунку: ${[...e.bundles, ...e.extras].filter(b => b.on)
      .map(b => b.name.toLowerCase() + (steppers[b.id] ? ` ${amount(b)}` : '') + (b.id === 'furniture' ? ` ${metres(furniture.width)} завширшки, ${metres(furniture.height)} заввишки` : '')).join(', ')}`,
  ].join('\n');
  $('tg').href = `https://t.me/${PHONE}?text=${encodeURIComponent(text)}`;
  $('viber').href = `viber://chat?number=${encodeURIComponent(PHONE)}&draft=${encodeURIComponent(text)}`;
}

// Уточнив розрахунок — пропонуємо надіслати саме його
const paintCta = () => {
  const open = $('own').open;
  $('tg').textContent = open ? 'Надіслати мій розрахунок у Telegram' : 'Записатися на огляд у Telegram';
  $('less').hidden = !open;
};
$('own').addEventListener('toggle', paintCta);
paintCta();

$('area').addEventListener('input', render);
$('back').addEventListener('click', () => ask(step - 1));
$('again').addEventListener('click', () => { answers = {}; ask(0); });

ask(0, false);
