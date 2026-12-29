// Калькулятор на сторінці v8: кілька питань → сума. Математика — в engine.js, ціни й норми — в prices.js.
import { PLACES, BUNDLES, WORKS, EXTRAS, CEILINGS, NORMS, USD } from './prices.js?v=20261229-0414-44';
import { estimate, setCount, setOn } from './engine.js?v=20261229-0414-44';
import { initLead } from './lead.js?v=20261229-0414-44';

const $ = id => document.getElementById(id);
const nf = new Intl.NumberFormat('uk-UA');
const uah = n => `${nf.format(n)} ₴`;

// options — список або функція від відповідей; when — коли питання взагалі потрібне
const STEPS = [
  { key: 'place', q: 'Що ремонтуємо?', options: PLACES.map((p, i) => ({ value: i, group: p.group, label: p.label, hint: p.hint ?? `≈ ${p.area} м²` })) },
  { key: 'area', q: 'Яка приблизно площа?', layout: 'half', when: () => Boolean(PLACES[answers.place]?.sizes),
    options: () => PLACES[answers.place].sizes.map(m2 => ({ value: m2, label: `≈ ${m2} м²` })) },
  { key: 'state', q: 'Що там зараз?', layout: 'wide', options: [
    { value: 'bare',  label: 'Голий бетон', hint: 'Ще без оздоблення' },
    { value: 'rough', label: 'Чорнові роботи готові', hint: 'Є штукатурка, електрика й труби' },
    { value: 'old',   label: 'Старий ремонт', hint: 'Хочу все оновити' },
  ] },
  { key: 'finish', q: 'Які стіни хочете?', layout: 'wide', options: [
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
let floors = 1;
let bundles = [];                                  // роботи з останнього розрахунку
let summary = '';                                  // останній розрахунок словами, іде в заявку
const furniture = { width: 0, height: ceiling.height };   // м, задає людина бігунками
let rate = USD.fallback;

// ---------- питання ----------
const steps = () => STEPS.filter(s => !s.when || s.when());

function ask(i, focus = true) {
  step = i;
  const s = steps()[i];
  const options = typeof s.options === 'function' ? s.options() : s.options;
  $('ask').hidden = false;
  markPath(0);
  $('res').hidden = true;
  $('question').textContent = s.q;
  $('back').hidden = i === 0;
  $('bar').replaceChildren(...steps().map((_, n) => {
    const mark = document.createElement('i');
    mark.className = n <= i ? 'is-on' : '';
    return mark;
  }));
  $('answers').className = `answers answers--${s.layout ?? 'grid'}`;
  $('answers').replaceChildren(...options.flatMap((o, n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = answers[s.key] === o.value ? 'is-picked' : '';
    b.innerHTML = `<b>${o.label}</b>${o.hint ? `<small>${o.hint}</small>` : ''}`;
    b.addEventListener('click', () => answer(s.key, o.value));
    if (!o.group || o.group === options[n - 1]?.group) return b;
    const heading = document.createElement('p');
    heading.textContent = o.group;
    return [heading, b];
  }));
  if (focus) $('question').focus({ preventScroll: true });
}

function answer(key, value) {
  answers[key] = value;
  if (step < steps().length - 1) return ask(step + 1);
  const place = PLACES[answers.place];
  [$('area').min, $('area').max] = place.sizes ? [10, 400] : [20, 200];
  $('area').value = place.sizes ? answers.area : place.area;
  floors = place.floors ?? 1;
  $('floorsBox').hidden = !place.floors;
  choice = {};
  changes = {};
  furniture.width = place.furnitureWidth;
  ceiling = CEILINGS[0];
  furniture.height = ceiling.height;
  extras = {};
  $('own').open = false;
  render();
  $('ask').hidden = true;
  $('res').hidden = false;
  markPath(1);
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
  const place = PLACES[answers.place];
  const area = +$('area').value;
  const params = { ...place, area, floors, height: ceiling.height, state: answers.state, finish: answers.finish };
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

  const about = [place.title, `${area} м²`, place.floors && FLOORS[floors - 1], `стелі ${ceiling.label}`].filter(Boolean).join(', ');
  $('resTitle').textContent = about;
  paintPresets(ceilingButtons, CEILINGS.indexOf(ceiling));
  paintPresets(floorButtons, floors - 1);
  $('sum').textContent = range;
  const added = e.extras.filter(x => x.on).map(x => x.name.toLowerCase());
  $('note').innerHTML = `Орієнтовно, за середніми цінами: роботи й чорнові матеріали${added.length ? ` + ${added.join(' + ')}` : ''}. <b>Окремо:</b> плитка, ламінат, шпалери чи фарба, двері, сантехніка, світильники${place.apart ? `, ${place.apart}` : ''}.`;
  $('areaOut').textContent = `${area} м²`;
  paintFill($('area'));

  BUNDLES.forEach(({ id }) => {
    const absent = !e.bundles.some(b => b.id === id);
    rows[id].label.hidden = absent;
    if (absent && steppers[id]) steppers[id].box.hidden = true;
    if (absent && options[id]) options[id].box.hidden = true;
  });
  bundles = e.bundles;
  const isTiled = id => bundles.some(b => b.id === id && b.on);
  for (const b of e.bundles) {
    const countBelow = b.on && steppers[b.id];   // опис і кількість — у рядку з кнопками − і +
    paintRow(b.id, b, countBelow ? b.needs ? describe(b, false) : explainCount(b, isTiled, place) : b.id === 'auxiliary' ? describeVolume(b, area) : describe(b, true), priceOf(b));
    paintStepper(b, area);
    paintOptions(b);
  }
  const [design, cabinets] = e.extras;
  paintRow('design', design, `від $${nf.format(design.usd)} за проєкт на всю площу ${area} м²`, `від ${rounded(design.sum)}`);
  paintRow('furniture', cabinets, `середня ціна за якісні меблі: ${nf.format(cabinets.m2)} м² × $${EXTRAS.furniture.usdPerM2}`, `≈ ${rounded(cabinets.sum)}`);
  paintFurniture(cabinets.on);
  summary = summarize(e, range, about);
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
    : bundle.works.filter(w => w.on && (withCount || !w.option)).map(w => (w.own ? `${w.name}: ${amount(w)}` : w.name)).join(', ');
  return withCount && bundle.unit ? [works, amount(bundle)].filter(Boolean).join(': ') : works;
}

// ціна пакета — разом з увімкненими підпунктами; вимкнений підпункт показує, скільки він додасть
function priceOf({ id, needs, on, sum }) {
  if (needs) return `${on ? '' : '+ '}${rounded(sum)}`;
  const parts = bundles.filter(b => b.needs === id && b.on);
  return `≈ ${rounded(parts.reduce((s, b) => s + b.sum, sum))}`;
}

// без цього людина бачить «90 м²» і «67 м²» при площі 35 і думає, що це помилка
function explainCount({ id, onWalls }, isTiled, { kitchen = true }) {
  if (id === 'wallTile') return `Стіни санвузла${kitchen ? ', кухонний фартух' : ''}. Є ще десь? Додайте`;
  if (id === 'floorTile') return 'Підлога санвузла. Є ще десь? Додайте';
  if (id === 'floor') return isTiled('floorTile') ? 'Підлога, де немає плитки' : '';
  if (!onWalls) return '';
  const tiles = id === 'plaster' ? ', разом зі стінами під плитку' : ', без стін під плитку';
  // у житлі є перегородки, тож стін виходить удвічі більше, ніж в одному залі такої ж площі
  const walls = kitchen ? 'Площа стін усіх кімнат, кухні, коридору, перегородки з обох боків' : 'Площа всіх стін, а не підлоги';
  return `${walls}${isTiled('wallTile') ? tiles : ''}`;
}

// підсобні: людина має бачити, за який обсяг ця ціна
function describeVolume({ share = 1 }, area) {
  if (share < 0.99) return 'лише для обраних робіт';
  return area > NORMS.auxiliaryUpTo ? `на весь об’єкт ${area} м²` : `на весь об’єкт до ${NORMS.auxiliaryUpTo} м²`;
}

// ---------- рядки з галочками: створюємо один раз, далі лише оновлюємо ----------
const rows = {};
function addRow(id, onChange) {
  const label = document.createElement('label');
  label.className = 'pick';
  label.innerHTML = '<input type="checkbox"><span><i></i><small></small></span><b></b>';
  const input = label.firstChild;
  onToggle(label, input, onChange);
  $('bundles').append(label);
  rows[id] = { label, input, name: label.querySelector('i'), what: label.querySelector('small'), price: label.querySelector('b') };
}
function onToggle(label, input, onChange) {
  let byPointer = false;
  label.addEventListener('pointerdown', () => { byPointer = true; });
  label.addEventListener('keydown', () => { byPointer = false; });
  input.addEventListener('change', () => {
    onChange(input.checked);
    render();
    if (byPointer) input.blur();   // рамка фокуса потрібна лише тим, хто ходить клавіатурою
  });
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
  const set = n => { ({ choice, changes } = setCount(bundles, { choice, changes }, id, n)); render(); };
  // з кроком 5 рухаємось круглими числами: 56 → 60 → 65 або 56 → 55 → 50
  less.addEventListener('click', () => set((Math.ceil(steppers[id].value / step) - 1) * step));
  more.addEventListener('click', () => set((Math.floor(steppers[id].value / step) + 1) * step));
  $('bundles').append(box);
  steppers[id] = { box, what: box.querySelector('span'), out: box.querySelector('output'), less, more, value: 0 };
}
function paintStepper(bundle, area) {
  const s = steppers[bundle.id];
  if (!s) return;
  s.value = bundle.qty;
  s.less.disabled = bundle.qty <= 1;
  s.more.disabled = bundle.qty >= bundle.max;
  s.box.hidden = !bundle.on;
  s.what.textContent = bundle.needs ? '' : bundle.base === area && bundle.qty < area ? 'частина площі' : describe(bundle, false);
  s.out.textContent = amount(bundle);
}

// Роботи всередині пакета, які можна прибрати окремо: склохолст і шпаклівка під фарбою.
const options = {};
function addOptions(bundleId) {
  const works = WORKS.filter(w => w.bundle === bundleId && w.option);
  if (!works.length) return;
  const box = document.createElement('div');
  box.className = 'suboptions';
  const items = works.map(({ option, name }) => {
    const label = document.createElement('label');
    label.innerHTML = `<input type="checkbox"><span>${name}</span><b></b>`;
    const input = label.firstChild;
    onToggle(label, input, on => { choice[option] = on; });
    box.append(label);
    return { option, input, price: label.lastChild };
  });
  $('bundles').append(box);
  options[bundleId] = { box, items };
}
function paintOptions(bundle) {
  const o = options[bundle.id];
  if (!o) return;
  o.box.hidden = !bundle.on || answers.finish !== 'paint';
  for (const { option, input, price } of o.items) {
    const work = bundle.works.find(w => w.option === option);
    if (!work) continue;
    input.checked = work.on;
    price.textContent = `${work.on ? '' : '+ '}${rounded(work.sum)}`;
  }
}

BUNDLES.forEach(b => {
  addRow(b.id, on => { ({ choice, changes } = setOn(bundles, { choice, changes }, b.id, on)); });
  if (b.count) addStepper(b);
  if (b.needs) [rows[b.id].label, steppers[b.id].box].forEach(el => el.classList.add('is-part'));
  addOptions(b.id);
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
const ceilingButtons = addPresets('ceilings', CEILINGS.map(c => c.label), i => {
  const preset = heightButtons.find(h => presetHeight(h) === furniture.height);   // «до стелі» лишається «до стелі»
  ceiling = CEILINGS[i];
  furniture.height = preset ? presetHeight(preset) : Math.min(furniture.height, ceiling.height);
});

// ---------- поверхи (лише будинок) ----------
const FLOORS = ['1 поверх', '2 поверхи', '3 поверхи'];
const floorButtons = addPresets('floors', FLOORS, i => { floors = i + 1; });

// ряд кнопок, з яких обрана одна
function addPresets(boxId, labels, onPick) {
  return labels.map((label, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', () => { onPick(i); render(); });
    $(boxId).append(b);
    return b;
  });
}
function paintPresets(buttons, picked) {
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === picked)));
}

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

// розрахунок словами, для менеджера
// менеджеру: з чим саме рахували фарбування
function withOptions({ id, works }) {
  if (!options[id] || answers.finish !== 'paint') return '';
  const picked = works.filter(w => w.option && w.on).map(w => w.name);
  return picked.length ? ` (+ ${picked.join(', ')})` : ' (без склохолсту й шпаклівки)';
}
function summarize(e, range, about) {
  const label = key => STEPS.find(s => s.key === key).options.find(o => o.value === answers[key]).label;
  return [
    about,
    `Зараз: ${label('state').toLowerCase()}. Стіни: ${label('finish').toLowerCase()}`,
    `Розрахунок на сайті: ${range}`,
    `У розрахунку: ${[...e.bundles, ...e.extras].filter(b => b.on)
      .map(b => b.name.toLowerCase() + (steppers[b.id] ? ` ${amount(b)}` : '') + withOptions(b) + (b.id === 'furniture' ? ` ${metres(furniture.width)} завширшки, ${metres(furniture.height)} заввишки` : '')).join(', ')}`,
  ].join('\n');
}

$('area').addEventListener('input', render);
$('back').addEventListener('click', () => ask(step - 1));
const lead = initLead($('lead'), $('leadSent'), () => summary);
$('again').addEventListener('click', () => {
  answers = {};
  lead.reset();
  ask(0);
  // картка стала коротшою, без цього людина опиняється на відгуках; плавна прокрутка тут зривається через зміну висоти
  $('calc').scrollIntoView({ behavior: 'instant' });
});

// плитки послуг «Приватні будинки» й «Комерція»: перше питання вже відповіли самим натисканням
document.querySelectorAll('[data-place]').forEach(tile => tile.addEventListener('click', () => {
  answers = {};
  lead.reset();
  step = 0;
  answer('place', PLACES.findIndex(p => p.id === tile.dataset.place));
}));

ask(0, false);
