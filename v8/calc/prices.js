// Прейскурант і норми калькулятора. Щоб змінити розрахунок, достатньо правити цей файл.

const POINTS = ['точка', 'точки', 'точок'];   // форми для 1, 2–4, 5 і більше

// Те, що бачить людина: зрозумілі пакети.
// states — у якому стані квартири пакет увімкнено одразу (немає — завжди), only — у якому його взагалі показувати,
// count — кількість, яку людина може уточнити кнопками − і +: measure — наш розрахунок (з engine.js), step — на скільки за натискання.
export const BUNDLES = [
  { id: 'demolition', name: 'Демонтаж старого ремонту', only: ['old'], count: { measure: 'floor', unit: 'м²', step: 1 } },
  { id: 'screed',    name: 'Стяжка підлоги', states: ['bare', 'old'], count: { measure: 'floor', unit: 'м²', step: 1 } },
  { id: 'plaster',   name: 'Вирівняти стіни', states: ['bare', 'old'], count: { measure: 'walls', unit: 'м²', step: 5 } },
  { id: 'finish',    name: { wallpaper: 'Шпалери', paint: 'Фарбування стін', unknown: 'Шпалери або фарба' }, count: { measure: 'dryWalls', unit: 'м²', step: 5 } },
  { id: 'tile',      name: 'Плитка в санвузлі й на кухні', count: { measure: 'tile', unit: 'м²', step: 1 } },
  { id: 'ceiling',   name: 'Натяжна стеля', count: { measure: 'floor', unit: 'м²', step: 1 } },
  { id: 'floor',     name: 'Ламінат і плінтуси', count: { measure: 'dryFloor', unit: 'м²', step: 1 } },
  { id: 'doors',     name: 'Міжкімнатні двері', count: { measure: 'doors', unit: 'шт', step: 1 } },
  { id: 'electric',  name: 'Електрика', states: ['bare', 'old'], count: { measure: 'electric', unit: POINTS, step: 5 } },
  { id: 'plumbing',  name: 'Сантехніка', states: ['bare', 'old'], count: { measure: 'plumbing', unit: POINTS, step: 1 } },
  { id: 'auxiliary', name: 'Підсобні роботи' },
  { id: 'warmFloor', name: 'Тепла підлога', states: [], count: { measure: 'bathFloor', unit: 'м²', step: 1 } },
  { id: 'drywall',   name: 'Гіпсокартон', states: [], count: { measure: 'drywall', unit: 'м²', step: 1 } },
];

// Розцінки прораба «робота з чорновими матеріалами», грн за одиницю. measure — обсяг, який рахує engine.js.
// whole — ціна за весь об'єкт: кількість людині не показуємо.
// own — обсяг відрізняється від кількості пакета, тож пишемо його окремо; fixed — він не змінюється разом із нею.
export const WORKS = [
  { bundle: 'demolition', name: 'уся квартира',           unit: 'м²',  price: 350,   measure: 'floor' },
  { bundle: 'screed',    name: 'уся квартира',            unit: 'м²',  price: 750,   measure: 'floor' },
  { bundle: 'plaster',   name: 'штукатурка',              unit: 'м²',  price: 550,   measure: 'walls' },
  { bundle: 'finish',    name: 'шпаклівка',               unit: 'м²',  price: 450,   measure: 'wallpaper' },
  { bundle: 'finish',    name: 'поклейка шпалер',         unit: 'м²',  price: 300,   measure: 'wallpaper' },
  { bundle: 'finish',    name: 'склохолст',               unit: 'м²',  price: 280,   measure: 'paint' },
  { bundle: 'finish',    name: 'шпаклівка',               unit: 'м²',  price: 550,   measure: 'paint' },
  { bundle: 'finish',    name: 'фарбування',              unit: 'м²',  price: 350,   measure: 'paint' },
  { bundle: 'tile',      name: 'плитка',                  unit: 'м²',  price: 1800,  measure: 'tile' },
  { bundle: 'tile',      name: 'гідроізоляція',           unit: 'м²',  price: 350,   measure: 'waterproof', fixed: true },
  { bundle: 'ceiling',   name: 'уся квартира',            unit: 'м²',  price: 650,   measure: 'floor' },
  { bundle: 'floor',     name: 'ламінат',                 unit: 'м²',  price: 450,   measure: 'dryFloor' },
  { bundle: 'floor',     name: 'плінтуси',                unit: 'м',   price: 350,   measure: 'skirting', own: true },
  { bundle: 'doors',     name: 'монтаж',                  unit: 'шт',  price: 2800,  measure: 'doors' },
  { bundle: 'electric',  name: 'розетки, вимикачі, світло', unit: POINTS, price: 650,  measure: 'electric' },
  { bundle: 'plumbing',  name: 'виводи води й каналізації', unit: POINTS, price: 4500, measure: 'plumbing' },
  { bundle: 'auxiliary', name: 'на весь об’єкт',          unit: '',    price: 30000, measure: 'auxiliary', whole: true },
  { bundle: 'warmFloor', name: 'санвузол або кухня',      unit: 'м²',  price: 850,   measure: 'bathFloor' },
  { bundle: 'drywall',   name: 'ніші, короби, перегородки', unit: 'м²', price: 1100, measure: 'drywall' },
];

// Ціни в доларах: додаються в суму за курсом НБУ. from/to — вилка (дизайн «від $15», тож нижче не буває).
export const EXTRAS = {
  design:    { name: 'Дизайн-проєкт', usdPerM2: 15, from: 1, to: 1.15 },
  furniture: { name: 'Меблі на замовлення', usdPerM2: 300, from: 0.9, to: 1.15 },
};

// Курс беремо з сайту НБУ; це запасний, якщо він недоступний (НБУ на 29.12.2026).
export const USD = {
  url: 'https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?valcode=USD&json',
  fallback: 44.97,
};

// Типова квартира за кількістю кімнат: людині не треба нічого вводити, але площу й меблі можна змінити.
// furnitureWidth — з якої ширини меблів (м) починаємо: припущення, звірити з реальними замовленнями.
export const FLATS = [
  { rooms: 0, label: 'Студія',    title: 'Студія',               area: 30,  baths: 1, furnitureWidth: 3 },
  { rooms: 1, label: '1 кімната', title: 'Однокімнатна квартира', area: 42,  baths: 1, furnitureWidth: 4 },
  { rooms: 2, label: '2 кімнати', title: 'Двокімнатна квартира',  area: 62,  baths: 1, furnitureWidth: 5 },
  { rooms: 3, label: '3 кімнати', title: 'Трикімнатна квартира',  area: 90,  baths: 2, furnitureWidth: 7 },
  { rooms: 4, label: '4 і більше', title: 'Велика квартира',      area: 130, baths: 2, furnitureWidth: 10 },
];

// Висота стель: label бачить людина, height іде в розрахунок (м). Перша — стандартна, обрана одразу.
export const CEILINGS = [
  { label: '2,8–3 м', height: 2.9 },
  { label: '3–3,6 м', height: 3.3 },
  { label: '4–4,3 м', height: 4.2 },
];

// Середні норми. Звіряти з реальними кошторисами компанії.
export const NORMS = {
  tileHeight: 3,             // м: вище плитку в санвузлі зазвичай не кладуть, решта стіни — під оздоблення
  openings: 0.12,            // частка стін, яку займають вікна й двері
  perimeterFactor: 4.2,      // периметр кімнати ≈ 4,2 × √площі (квадрат — 4,0, витягнута — більше)
  bathArea: 4.5,             // м² підлоги одного санвузла
  apronArea: 3,              // м² кухонного фартуха
  wetZoneWall: 4,            // м² гідроізоляції стін на один санвузол
  electricPerM2: 0.9,        // точок електрики на м² квартири
  plumbingPerBath: 4,        // умивальник, унітаз, ванна або душ, пральна машина
  plumbingKitchen: 2,        // мийка, посудомийна машина
  doorWidth: 0.9,            // м
  auxiliaryUpTo: 45,         // м²: підсобні 30 000 ₴ — до цієї площі, далі пропорційно (припущення)
  drywallStart: 10,          // м²: з якої кількості починаємо, якщо людина додала гіпсокартон
};

// Вилка навколо розрахованої суми.
export const SPREAD = { from: 0.9, to: 1.15 };

export const PHONE = '+380972730299';
