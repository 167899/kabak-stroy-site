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

// ---------- квіз ----------
class Quiz {
  constructor(form) {
    this.form = form;
    this.steps = $$('.q', form);
    this.step = 0;
    this.next = $('#quizNext');
    this.back = $('#quizBack');
    this.err = $('#quizErr');
    this.next.addEventListener('click', () => this.forward());
    this.back.addEventListener('click', () => this.go(this.step - 1));
    form.addEventListener('submit', e => { e.preventDefault(); this.forward(); });
    // одна відповідь — одразу наступний крок
    $$('.q input[type="radio"]', form).forEach(r => r.addEventListener('change', () => {
      if (r.name !== 'channel') setTimeout(() => this.forward(), 180);
    }));
    const area = $('#area');
    const paint = () => {
      $('#areaOut').textContent = area.value;
      area.style.setProperty('--fill', (area.value - area.min) / (area.max - area.min) * 100 + '%');
    };
    area.addEventListener('input', paint);
    paint();
    this.go(0);
  }

  missing() {
    const fs = this.steps[this.step];
    const radios = $$('input[type="radio"]', fs);
    if (radios.length && !radios.some(r => r.checked)) return 'Оберіть один варіант.';
    const phone = $('input[type="tel"]', fs);
    if (phone) {
      const ok = phone.value.replace(/\D/g, '').length >= 10;
      phone.setAttribute('aria-invalid', String(!ok));
      if (!ok) { phone.focus(); return 'Вкажіть номер телефону, щоб ми надіслали кошторис.'; }
    }
    return '';
  }

  forward() {
    const problem = this.missing();
    this.err.textContent = problem;
    if (problem) return;
    if (this.step === this.steps.length - 1) return this.finish();
    this.go(this.step + 1);
  }

  go(i) {
    this.step = Math.max(0, i);
    this.err.textContent = '';
    this.steps.forEach((s, n) => s.classList.toggle('is-on', n === this.step));
    const total = this.steps.length;
    $('#quizBar').style.width = ((this.step + 1) / total) * 100 + '%';
    $('#quizCount').textContent = `Крок ${this.step + 1} з ${total}`;
    this.back.hidden = this.step === 0;
    this.next.textContent = this.step === total - 1 ? 'Отримати кошторис' : 'Далі';
  }

  finish() {
    this.steps.forEach(s => s.classList.remove('is-on'));
    $('#quizBar').style.width = '100%';
    $('#quizCount').textContent = 'Заявку прийнято';
    $('#quizDone').hidden = false;
    $('.quiz__nav', this.form).hidden = true;
  }
}
new Quiz($('#quizForm'));
