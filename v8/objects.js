// Kabak Stroy, v8 — стрічки «Наші об’єкти»: перетягування мишею і неактивні стрілки на краях.
// Самі стрілки гортає загальний код з ../v6/app.js (.arrows[data-for]).
document.querySelectorAll('.obj__row').forEach(row => {
  const arrows = document.querySelector(`.arrows[data-for="${row.id}"]`);
  const [prev, next] = arrows ? arrows.querySelectorAll('button') : [];

  const sync = () => {
    if (!prev) return;
    const max = row.scrollWidth - row.clientWidth - 2;
    prev.disabled = row.scrollLeft <= 2;
    next.disabled = row.scrollLeft >= max;
    arrows.hidden = max <= 0;
  };
  row.addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync);
  addEventListener('load', sync);
  sync();

  // перетягування мишею (на тач-екранах працює звичайний свайп)
  let startX = 0, startLeft = 0, moved = false, down = false;
  row.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; moved = false; startX = e.clientX; startLeft = row.scrollLeft;
    row.classList.add('is-drag');
  });
  addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 4) moved = true;
    row.scrollLeft = startLeft - dx;
  });
  addEventListener('pointerup', () => {
    if (!down) return;
    down = false; row.classList.remove('is-drag');
    // доводимо до найближчого фото
    const step = row.querySelector('figure').offsetWidth + parseFloat(getComputedStyle(row).columnGap || 14);
    row.scrollTo({ left: Math.round(row.scrollLeft / step) * step, behavior: 'smooth' });
  });
  row.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  row.addEventListener('dragstart', e => e.preventDefault());
});
