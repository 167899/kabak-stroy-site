// Kabak Stroy, v8 — вартість, написана від руки прямо на фото об’єкта.
// Ціна — за ВСЮ квартиру, тому напис лише один: на першому фото об’єкта, а не на кожній кімнаті.
// УВАГА: суми орієнтовні, з нашого калькулятора (голий бетон, фарбовані стіни, без чистових матеріалів).
// Замінити на реальні від клієнта. Об’єкта немає в списку — напису немає.
(() => {
  const PRICES = {
    'obj-atmosfera': { what: 'Уся квартира 161 м²', price: '≈ 1,3 млн грн', corner: 'tl' },
    'obj-zhemchuzhyna-54': { what: 'Уся квартира 121 м²', price: '≈ 1,05 млн грн', corner: 'tl' },
  };

  for (const [id, { what, price, corner }] of Object.entries(PRICES)) {
    const figure = document.querySelector(`#${id} figure`);
    if (!figure) continue;
    figure.dataset.price = `Вартість робіт під ключ, ${what.toLowerCase()}: ${price}`;   // підпис у перегляді на весь екран
    const shot = document.createElement('div');
    shot.className = 'shot';
    const img = figure.querySelector('img');
    img.before(shot);
    shot.append(img);
    shot.insertAdjacentHTML('beforeend',
      `<p class="price price--${corner}">${what}<b>${price}</b><svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path d="M3 9C40 3 78 4 112 6s62 1 85-3M30 12c40-4 84-4 128-2"/></svg><small>вартість робіт під ключ</small></p>`);
  }
})();
