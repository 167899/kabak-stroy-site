// Kabak Stroy — анимации для версий 2 и 3 (подключается после main.js).
// Всё отключается при системной настройке «уменьшить движение».
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  root.classList.add('motion');

  // 1. Заголовки по словам: каждое слово выезжает снизу с задержкой
  const splitWords = el => {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const w = document.createElement('span'); w.className = 'w';
            const inner = document.createElement('span'); inner.textContent = part;
            inner.style.transitionDelay = (i++ * 0.06) + 's';
            w.append(inner); frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  };
  document.querySelectorAll('.hero__title, .section__title').forEach(splitWords);

  // 2. Первый экран: запускаем после загрузки
  requestAnimationFrame(() => setTimeout(() => root.classList.add('loaded'), 60));

  // 3. Элементы в сетках появляются по очереди
  ['.services', '.gallery', '.steps', '.insta__grid', '.onsite__grid', '.faq__list', '.reviews__grid']
    .forEach(sel => document.querySelectorAll(sel).forEach(group => {
      [...group.children].forEach((child, i) => { child.style.transitionDelay = Math.min(i, 6) * 0.08 + 's'; });
    }));

  // 4. Полоса прогресса прокрутки
  const bar = document.createElement('div'); bar.className = 'progress';
  document.body.append(bar);

  // 5. Лёгкий параллакс фото
  const para = [...document.querySelectorAll('.service--big img')];
  let ticking = false;
  const onScroll = () => {
    const max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    para.forEach(img => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      img.style.setProperty('--py', (p * -40).toFixed(1) + 'px');
    });
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // 6. Наклон карточек за курсором (только мышь)
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.service:not(.service--big), .review, .steps li').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--rx', (y * -5).toFixed(2) + 'deg');
        card.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg');
        card.style.setProperty('--mx', (x + 0.5) * 100 + '%');
        card.style.setProperty('--my', (y + 0.5) * 100 + '%');
      });
      card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
    });
  }
})();
