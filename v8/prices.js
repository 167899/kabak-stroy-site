// Kabak Stroy, v8 — вартість, написана від руки прямо на фото об’єктів. Ціна кожного об’єкта — один рядок тут.
// УВАГА: суми орієнтовні, з нашого калькулятора (голий бетон, фарбовані стіни, без чистових матеріалів).
// Перед публікацією замінити на реальні від клієнта. null — ціни ще немає, напис не показуємо.
(() => {
  const PRICES = {
    'obj-atmosfera': '≈ 1,3 млн грн',
    'obj-zhemchuzhyna-54': '≈ 1,05 млн грн',
    'obj-houses': null,
    'obj-other': null,
  };
  const EVERY = 3;                              // напис на кожному третьому фото, щоб не рябіло
  const CORNERS = ['tl', 'br', 'tr', 'bl'];     // щоразу в іншому куті

  for (const [id, price] of Object.entries(PRICES)) {
    const row = document.getElementById(id);
    if (!row || !price) continue;
    row.dataset.price = `Вартість робіт ${price}`;   // підпис у перегляді на весь екран
    row.querySelectorAll('figure').forEach((figure, i) => {
      if (i % EVERY) return;
      const shot = document.createElement('div');
      shot.className = 'shot';
      const img = figure.querySelector('img');
      img.before(shot);
      shot.append(img);
      shot.insertAdjacentHTML('beforeend',
        `<p class="price price--${CORNERS[(i / EVERY) % CORNERS.length]}">Вартість робіт<b>${price}</b><svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path d="M3 9C40 3 78 4 112 6s62 1 85-3M30 12c40-4 84-4 128-2"/></svg></p>`);
    });
  }
})();
