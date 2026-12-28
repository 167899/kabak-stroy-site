// Заявка з калькулятора: ім’я, телефон + розрахунок → lead.php → Telegram-бот → група менеджерів.
const URL = 'lead.php';
// GitHub Pages не виконує PHP, тому там форма лише показує, як вона працюватиме
const DEMO = location.hostname.endsWith('.github.io');

// 067…, 67…, 380…, +49… → міжнародний номер; null — номер неповний
export function normalizePhone(raw) {
  const digits = raw.replace(/\D/g, '');
  if (/^0\d{9}$/.test(digits)) return `+38${digits}`;
  if (/^[1-9]\d{8}$/.test(digits)) return `+380${digits}`;
  if (/^380/.test(digits)) return digits.length === 12 ? `+${digits}` : null;
  return /^[1-9]\d{9,14}$/.test(digits) ? `+${digits}` : null;
}

export function initLead(form, sent, getSummary) {
  const { name, phone, website } = form.elements;
  const button = form.querySelector('[type="submit"]');
  const error = form.querySelector('[role="alert"]');
  // field — поле, яке треба виправити; без нього помилка стосується всієї заявки
  const fail = (text, field) => {
    error.textContent = text;
    error.hidden = !text;
    [name, phone].forEach(f => f.setAttribute('aria-invalid', String(f === field)));
    field?.focus();
  };

  form.addEventListener('input', () => fail(''));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const person = name.value.trim();
    const number = normalizePhone(phone.value);
    if (!person) return fail('Напишіть, як до вас звертатися.', name);
    if (!phone.value.trim()) return fail('Залиште телефон, щоб ми могли зв’язатися з вами.', phone);
    if (!number) return fail('Перевірте номер: здається, він неповний.', phone);

    if (DEMO) return fail('Це демо-версія сайту: заявки ще не надсилаються. Напишіть нам у Telegram, Viber або подзвоніть.');

    fail('');
    button.disabled = true;
    try {
      const response = await fetch(URL, {
        method: 'POST',
        body: new URLSearchParams({ name: person, phone: number, summary: getSummary(), website: website.value }),
      });
      // статичний хостинг може відповісти 200 самим файлом, тому чекаємо саме { ok: true }
      if (!response.ok || (await response.json()).ok !== true) throw new Error(`lead: ${response.status}`);
      form.hidden = true;
      sent.hidden = false;
      sent.focus();
    } catch {
      fail('Не вдалося надіслати заявку. Напишіть нам у Telegram, Viber або подзвоніть.');
    } finally {
      button.disabled = false;
    }
  });

  return { reset() { form.hidden = false; sent.hidden = true; fail(''); } };
}
