// Kabak Stroy, v8 — перегляд фото на весь екран.
// Натиск на фото в стрічці відкриває її фото по черзі: стрілки, свайп, клавіші ← → і Esc.
(() => {
  const GROUPS = '.obj__row, .collage, .live__row';

  const box = document.createElement('dialog');
  box.className = 'lb';
  box.setAttribute('aria-label', 'Перегляд фото');
  box.innerHTML = `
    <figure class="lb__fig"><div class="shot lb__shot"><img class="lb__img" alt=""></div><figcaption class="lb__cap"></figcaption></figure>
    <button class="lb__btn lb__prev" type="button" aria-label="Попереднє фото"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
    <button class="lb__btn lb__next" type="button" aria-label="Наступне фото"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
    <button class="lb__btn lb__close" type="button" aria-label="Закрити"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
  document.body.append(box);
  const shot = box.querySelector('.lb__shot'), img = box.querySelector('.lb__img'), cap = box.querySelector('.lb__cap');

  let items = [], i = 0, title = '';

  const show = n => {
    i = (n + items.length) % items.length;
    const fig = items[i], src = fig.querySelector('img');
    img.src = src.currentSrc || src.src;
    img.alt = src.alt;
    // вартість, написана на фото, лишається на фото і в повному розмірі
    shot.querySelector('.price')?.remove();
    const price = fig.querySelector('.price');
    if (price) shot.append(price.cloneNode(true));
    const text = fig.querySelector('figcaption')?.textContent || '';
    cap.textContent = [title, text].filter(Boolean).join(' · ') + `  ${i + 1} / ${items.length}`;
    // підвантажуємо сусіднє фото заздалегідь
    const next = items[(i + 1) % items.length].querySelector('img');
    if (next) new Image().src = next.src;
  };

  const open = (group, fig) => {
    items = [...group.querySelectorAll('figure')].filter(f => f.querySelector('img'));
    const h = group.closest('.obj')?.querySelector('.obj__t');
    title = h ? [h.firstChild.textContent, h.querySelector('span')?.textContent].map(t => t?.trim()).filter(Boolean).join(' · ') : '';
    show(items.indexOf(fig));
    box.showModal();
    document.documentElement.classList.add('lb-open');
  };

  document.querySelectorAll(GROUPS).forEach(group => {
    group.addEventListener('click', e => {
      const fig = e.target.closest('figure');
      if (fig && fig.querySelector('img')) open(group, fig);
    });
  });

  box.querySelector('.lb__prev').addEventListener('click', () => show(i - 1));
  box.querySelector('.lb__next').addEventListener('click', () => show(i + 1));
  box.querySelector('.lb__close').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });   // клік по фону
  box.addEventListener('close', () => document.documentElement.classList.remove('lb-open'));
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });

  // свайп на телефоні
  let x0 = null;
  box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
  });
})();
