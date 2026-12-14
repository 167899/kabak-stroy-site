// Kabak Stroy — демо 6. Модулі: шапка/меню, нижня панель, стрілки каруселей, квіз-кошторис.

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

// ---------- нижня панель: після першого екрана, але не поверх квізу й контактів ----------
const dock = $('#dock');
const hero = $('.hero');
addEventListener('scroll', () => dock.classList.toggle('is-shown', scrollY > hero.offsetHeight * 0.7), { passive: true });
const covering = new Set();
const io = new IntersectionObserver(entries => {
  entries.forEach(e => e.isIntersecting ? covering.add(e.target) : covering.delete(e.target));
  dock.classList.toggle('is-hidden', covering.size > 0);
});
['#quiz', '#contacts'].forEach(id => io.observe($(id)));

// ---------- стрілки каруселей ----------
$$('.arrows').forEach(group => {
  const track = document.getElementById(group.dataset.for);
  $$('button', group).forEach(b => b.addEventListener('click', () =>
    track.scrollBy({ left: +b.dataset.dir * track.clientWidth * 0.8, behavior: 'smooth' })));
});

// ---------- квіз: одразу показує орієнтовну вартість ----------
// Демо-тарифи (грн за м² робіт, без матеріалів). Реальні ціни компанії підставити тут.
const TARIFF = {
  state: {
    'Голий бетон':    { from: 6000, to: 8000, weeks: 8 },
    'Старий ремонт':  { from: 6500, to: 8800, weeks: 10 },
    'Чорнові готові': { from: 3500, to: 5000, weeks: 5 },
  },
  object: { 'Квартира': 1, 'Будинок': 1.12, 'Комерція': 0.95 },
  designPerM2: 700,       // якщо потрібна допомога з дизайн-проєктом
  weeksPerM2: 0.12,
};

const money = n => new Intl.NumberFormat('uk-UA').format(Math.round(n / 10000) * 10000);
const plural = (n, one, few, many) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};

function estimate({ object, state, area, design }) {
  const t = TARIFF.state[state];
  const k = TARIFF.object[object];
  const extra = design === 'Потрібен' ? TARIFF.designPerM2 : 0;
  const weeks = Math.round((t.weeks + area * TARIFF.weeksPerM2) * (object === 'Будинок' ? 1.2 : 1));
  return { from: area * (t.from * k + extra), to: area * (t.to * k + extra), weeks };
}

class Quiz {
  constructor(form) {
    this.form = form;
    this.steps = $$('.q', form);
    this.next = $('#quizNext');
    this.back = $('#quizBack');
    this.err = $('#quizErr');
    this.result = $('#quizResult');
    this.next.addEventListener('click', () => this.forward());
    this.back.addEventListener('click', () => this.go(this.step - 1));
    $('#quizAgain').addEventListener('click', () => this.go(0));
    form.addEventListener('submit', e => { e.preventDefault(); this.result.hidden ? this.forward() : this.send(); });
    $$('.q input[type="radio"]', form).forEach(r =>
      r.addEventListener('change', () => setTimeout(() => this.forward(), 180)));
    const area = $('#area');
    const paint = () => {
      $('#areaOut').textContent = area.value;
      area.style.setProperty('--fill', (area.value - area.min) / (area.max - area.min) * 100 + '%');
    };
    area.addEventListener('input', paint);
    paint();
    this.go(0);
  }

  answers() {
    const f = this.form.elements;
    return { object: f.object.value, state: f.state.value, area: +f.area.value, design: f.design.value };
  }

  forward() {
    const radios = $$('input[type="radio"]', this.steps[this.step]);
    const problem = radios.length && !radios.some(r => r.checked) ? 'Оберіть один варіант.' : '';
    this.err.textContent = problem;
    if (problem) return;
    if (this.step === this.steps.length - 1) return this.show();
    this.go(this.step + 1);
  }

  go(i) {
    this.step = Math.max(0, i);
    this.err.textContent = '';
    this.result.hidden = true;
    $('.quiz__nav', this.form).hidden = false;
    this.steps.forEach((s, n) => s.classList.toggle('is-on', n === this.step));
    const total = this.steps.length;
    $('#quizBar').style.width = ((this.step + 1) / (total + 1)) * 100 + '%';
    $('#quizCount').textContent = `Питання ${this.step + 1} з ${total}`;
    this.back.hidden = this.step === 0;
    this.next.textContent = this.step === total - 1 ? 'Показати вартість' : 'Далі';
  }

  show() {
    const a = this.answers();
    const e = estimate(a);
    this.steps.forEach(s => s.classList.remove('is-on'));
    $('.quiz__nav', this.form).hidden = true;
    $('#quizBar').style.width = '100%';
    $('#quizCount').textContent = 'Ваш розрахунок';
    $('#resSum').textContent = `${money(e.from)} – ${money(e.to)} ₴`;
    $('#resTerm').textContent = `≈ ${e.weeks} ${plural(e.weeks, 'тиждень', 'тижні', 'тижнів')}`;
    $('#resObj').textContent = `${a.object}, ${a.area} м², ${a.state.toLowerCase()}`;
    $('#quizLead').hidden = false;
    $('#quizSent').hidden = true;
    this.result.hidden = false;
  }

  send() {
    const phone = this.form.elements.phone;
    const ok = phone.value.replace(/\D/g, '').length >= 10;
    phone.setAttribute('aria-invalid', String(!ok));
    this.err.textContent = ok ? '' : 'Вкажіть номер телефону, щоб ми надіслали кошторис.';
    if (!ok) return phone.focus();
    $('#quizLead').hidden = true;
    $('#quizSent').hidden = false;
  }
}
const quiz = new Quiz($("#quizForm"));
