// Прейскурант і норми калькулятора. Щоб змінити розрахунок, достатньо правити цей файл.

const POINTS = ['точка', 'точки', 'точок'];   // форми для 1, 2–4, 5 і більше

// Те, що бачить людина: зрозумілі пакети.
// states — у якому стані квартири пакет увімкнено одразу (немає — завжди), only — у якому його взагалі показувати,
// needs — підпункт цього пакета: видно лише разом із ним, його ціна входить у ціну пакета на екрані,
// onWalls — рахуємо стіни, а не підлогу: пояснюємо людині, чому метрів більше, ніж площа приміщення,
// byVolume — ціна зменшується разом із прибраними роботами: повна лише за повного ремонту з голого бетону (припущення, звірити з прорабом),
// count — кількість, яку людина може уточнити кнопками − і +: measure — наш розрахунок (з engine.js), step — на скільки за натискання.
// max — більше не дамо поставити: { обсяг: у скільки разів }, діє найменша межа.
export const BUNDLES = [
  { id: 'demolition', name: 'Демонтаж старого ремонту', only: ['old'], count: { measure: 'floor', unit: 'м²', step: 1, max: { floor: 1 } } },
  { id: 'screed',    name: 'Стяжка підлоги', states: ['bare', 'old'], count: { measure: 'floor', unit: 'м²', step: 1, max: { floor: 1 } } },
  { id: 'plaster',   name: 'Вирівняти стіни', states: ['bare', 'old'], onWalls: true, count: { measure: 'walls', unit: 'м²', step: 1, max: { walls: 1.5 } } },
  { id: 'finish',    name: { wallpaper: 'Шпалери', paint: 'Фарбування стін', unknown: 'Шпалери або фарба' }, onWalls: true, count: { measure: 'dryWalls', unit: 'м²', step: 1, max: { walls: 1.5 } } },
  { id: 'wallTile',  name: 'Плитка на стіни', count: { measure: 'wallTile', unit: 'м²', step: 1, max: { wallTile: 3, walls: 1 } } },
  { id: 'floorTile', name: 'Плитка на підлогу', count: { measure: 'floorTile', unit: 'м²', step: 1, max: { floor: 1 } } },
  { id: 'floor',     name: 'Ламінат і плінтуси', count: { measure: 'dryFloor', unit: 'м²', step: 1, max: { floor: 1 } } },
  { id: 'ceiling',   name: 'Натяжна стеля', count: { measure: 'floor', unit: 'м²', step: 1, max: { floor: 1 } } },
  { id: 'spots',     name: 'Точкові світильники', needs: 'ceiling', count: { measure: 'spots', unit: 'шт', step: 1, max: { spots: 3 } } },
  { id: 'cornice',   name: 'Прихований карниз для штор', needs: 'ceiling', count: { measure: 'cornice', unit: 'м', step: 1, max: { cornice: 4 } } },
  { id: 'doors',     name: 'Міжкімнатні двері', count: { measure: 'doors', unit: 'шт', step: 1, max: { doors: 3 } } },
  { id: 'electric',  name: 'Електрика', states: ['bare', 'old'], count: { measure: 'electric', unit: POINTS, step: 5, max: { electric: 3 } } },
  { id: 'plumbing',  name: 'Сантехніка', states: ['bare', 'old'], count: { measure: 'plumbing', unit: POINTS, step: 1, max: { plumbing: 3 } } },
  { id: 'auxiliary', name: 'Підсобні роботи', byVolume: true },
  { id: 'warmFloor', name: 'Тепла підлога', states: [], count: { measure: 'bathFloor', unit: 'м²', step: 1, max: { floor: 1 } } },
  { id: 'drywall',   name: 'Гіпсокартон', states: [], count: { measure: 'drywall', unit: 'м²', step: 1, max: { walls: 1.5 } } },
];

// Розцінки прораба «робота з чорновими матеріалами», грн за одиницю. measure — обсяг, який рахує engine.js.
// whole — ціна за весь об'єкт: кількість людині не показуємо.
// option — роботу можна прибрати окремою галочкою, не вимикаючи весь пакет.
// own — обсяг відрізняється від кількості пакета, тож пишемо його окремо; fixed — він не росте разом із нею.
export const WORKS = [
  { bundle: 'demolition', name: 'уся площа',              unit: 'м²',  price: 350,   measure: 'floor' },
  { bundle: 'screed',    name: 'уся площа',               unit: 'м²',  price: 750,   measure: 'floor' },
  { bundle: 'plaster',   name: 'штукатурка',              unit: 'м²',  price: 550,   measure: 'walls' },
  { bundle: 'finish',    name: 'шпаклівка',               unit: 'м²',  price: 450,   measure: 'wallpaper' },
  { bundle: 'finish',    name: 'поклейка шпалер',         unit: 'м²',  price: 300,   measure: 'wallpaper' },
  { bundle: 'finish',    name: 'склохолст',               unit: 'м²',  price: 280,   measure: 'paint', option: 'fiberglass' },
  { bundle: 'finish',    name: 'шпаклівка',               unit: 'м²',  price: 550,   measure: 'paint', option: 'putty' },
  { bundle: 'finish',    name: 'фарбування',              unit: 'м²',  price: 350,   measure: 'paint' },
  { bundle: 'wallTile',  name: 'плитка',              unit: 'м²',  price: 1800,  measure: 'wallTile' },
  { bundle: 'wallTile',  name: 'гідроізоляція',       unit: 'м²',  price: 350,   measure: 'wetWalls', fixed: true },
  { bundle: 'floorTile', name: 'плитка',              unit: 'м²',  price: 1800,  measure: 'floorTile' },
  { bundle: 'floorTile', name: 'гідроізоляція',       unit: 'м²',  price: 350,   measure: 'bathFloor', fixed: true },
  { bundle: 'ceiling',   name: 'уся площа',               unit: 'м²',  price: 650,   measure: 'floor' },
  // З реального кошторису натяжних стель в Одесі (46 м²): світильник = платформа 250 + встановлення 200 + провід 70;
  // карниз = 1650 за метр + закінчення. Саме полотно з профілем там вийшло 647 за м², як у прораба.
  { bundle: 'spots',     name: 'встановлення без самих світильників', unit: 'шт', price: 520, measure: 'spots' },
  { bundle: 'cornice',   name: 'ніша з профілем',     unit: 'м',   price: 1900,  measure: 'cornice' },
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

// Що ремонтуємо. Типові площа, кімнати й санвузли, щоб людині не треба було нічого вводити; площу й меблі можна змінити.
// areaPerBath — у будинку санвузли рахуємо за площею (1–3); bathOptional — санвузла може не бути, тож перегородок під нього не додаємо.
// furnitureWidth — з якої ширини меблів (м) починаємо: припущення, звірити з реальними замовленнями.
// sizes — площі на вибір, коли за назвою розмір не вгадати; apart — що ще не входить у ціну; off — пакети й окремі роботи (option), вимкнені одразу.
// Для всього, крім квартир, норми — припущення. Звірити з прорабом.
// auxiliaryShare — підсобні як частка обраних робіт (припущення: у квартирах виходить 7–13 %), але не дорожче за ціну прораба;
// інакше в гаражі підсобні коштували б більше, ніж саме фарбування. У житлі частки немає: там повний ремонт з голого бетону — повна ціна прораба.
export const PLACES = [
  { group: 'Житло', label: 'Студія', title: 'Студія', rooms: 0, area: 30, baths: 1, furnitureWidth: 3 },
  { group: 'Житло', label: '1 кімната', title: 'Однокімнатна квартира', rooms: 1, area: 42, baths: 1, furnitureWidth: 4 },
  { group: 'Житло', label: '2 кімнати', title: 'Двокімнатна квартира', rooms: 2, area: 62, baths: 1, furnitureWidth: 5 },
  { group: 'Житло', label: '3 кімнати', title: 'Трикімнатна квартира', rooms: 3, area: 90, baths: 2, furnitureWidth: 7 },
  { group: 'Житло', label: '4 і більше', title: 'Велика квартира', rooms: 4, area: 130, baths: 2, furnitureWidth: 10 },
  { id: 'house', group: 'Житло', label: 'Будинок', hint: '1–3 поверхи', title: 'Будинок', rooms: 4, areaPerBath: 75, floors: 2,
    sizes: [80, 120, 180, 250], furnitureWidth: 10, apart: 'сходи, фасад, дах, опалення' },
  { id: 'shop', group: 'Інші приміщення', label: 'Магазин, офіс', hint: 'салон, кафе, кабінет', title: 'Магазин або офіс', rooms: 0, baths: 1, bathOptional: true, kitchen: false,
    sizes: [20, 35, 60, 120], electricPerM2: 0.6, auxiliaryShare: 0.1, furnitureWidth: 4, apart: 'вентиляція, вивіска, обладнання', off: ['wallTile', 'floorTile', 'plumbing', 'doors', 'cornice'] },
  { id: 'garage', group: 'Інші приміщення', label: 'Гараж, склад', hint: 'майстерня, підвал', title: 'Гараж або склад', rooms: 0, baths: 1, bathOptional: true, kitchen: false,
    sizes: [20, 40, 80, 150], electricPerM2: 0.3, auxiliaryShare: 0.1, furnitureWidth: 3, apart: 'ворота, вентиляція, опалення', off: ['wallTile', 'floorTile', 'plumbing', 'doors', 'floor', 'ceiling', 'fiberglass', 'putty'] },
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
  electricPerM2: 0.9,        // точок електрики на м² житла
  plumbingPerBath: 4,        // умивальник, унітаз, ванна або душ, пральна машина
  plumbingKitchen: 2,        // мийка, посудомийна машина
  doorWidth: 0.9,            // м
  auxiliaryUpTo: 45,         // м²: підсобні 30 000 ₴ — до цієї площі, далі пропорційно (припущення)
  spotsPerM2: 1 / 2,         // точкових світильників на м² стелі (25 шт на 46 м² у реальному кошторисі)
  corniceWidth: 3,           // м карниза на одну кімнату чи кухню
  drywallStart: 10,          // м²: з якої кількості починаємо, якщо людина додала гіпсокартон
};

// Вилка навколо розрахованої суми: ціни прораба близькі до найнижчих на ринку, тож униз майже не буває, а вгору — легко.
export const SPREAD = { from: 0.95, to: 1.35 };
