// Kabak Stroy — демо 4: звёздное небо на canvas и свет за курсором.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.getElementById('space');
  const ctx = cv.getContext('2d');
  let w, h, dpr, stars = [];

  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = cv.width = innerWidth * dpr; h = cv.height = innerHeight * dpr;
    cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
    const count = Math.round((innerWidth * innerHeight) / 5200);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      z: Math.random() * 0.8 + 0.2,            // глубина: ближние ярче и быстрее
      t: Math.random() * Math.PI * 2,           // фаза мерцания
      hue: Math.random() < 0.15 ? (Math.random() < 0.5 ? 160 : 260) : 0,
    }));
  };

  let lastY = scrollY;
  const draw = time => {
    const dy = (scrollY - lastY) * dpr; lastY = scrollY;
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      s.y -= dy * s.z * 0.15;                   // параллакс при прокрутке
      s.x += s.z * 0.06 * dpr;                  // медленный дрейф
      if (s.x > w) s.x = 0;
      if (s.y < 0) s.y += h; else if (s.y > h) s.y -= h;
      const a = 0.35 + 0.65 * Math.abs(Math.sin(s.t + time * 0.0012 * s.z));
      const r = s.z * 1.3 * dpr;
      ctx.beginPath();
      ctx.fillStyle = s.hue ? `hsla(${s.hue}, 100%, 75%, ${a})` : `rgba(235, 245, 255, ${a * s.z})`;
      ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reduce) requestAnimationFrame(draw);
  };

  resize();
  addEventListener('resize', resize);
  requestAnimationFrame(draw);

  // свет за курсором (только мышь)
  const glow = document.querySelector('.cursor-glow');
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    addEventListener('pointermove', e => {
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      glow.style.opacity = 1;
    }, { passive: true });
  }
})();
