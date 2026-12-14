// Демо 7: перше питання розрахунку стоїть на першому екрані.
// Квіз (const quiz) підключається з ../v6/app.js; тут лише передаємо йому першу відповідь.
document.querySelectorAll('.pick [data-object]').forEach(btn => btn.addEventListener('click', () => {
  const radio = document.querySelector(`.q input[name="object"][value="${btn.dataset.object}"]`);
  radio.checked = true;
  quiz.go(1);
  document.querySelector('.quiz__card').scrollIntoView({ behavior: 'smooth', block: 'center' });
}));
