// Розрахунок без прив'язки до сторінки: параметри приміщення → обсяги → суми.
import { BUNDLES, WORKS, EXTRAS, NORMS as N, SPREAD } from './prices.js?v=20261229-0458-50';

const PAINT_SHARE = { wallpaper: 0, unknown: 0.5, paint: 1 };

// tiles — скільки м² стін і підлоги під плиткою. Фарбуємо й стелимо ламінат там, де її немає;
// штукатурка й стяжка від плитки не залежать.
export function measure({
  area, rooms, finish, height, kitchen = true, floors = 1, electricPerM2 = N.electricPerM2, bathOptional = false,
  areaPerBath, baths = Math.min(3, Math.max(1, Math.round(area / areaPerBath))),
  tiles = { walls: 0, floor: 0 },
}) {
  // Стіни: rooms кімнат + кухня + коридор + санвузли; що більше приміщень, то більше стін.
  // Без кухні — це один зал (магазин, гараж); кожен наступний поверх додає хол зі сходами.
  const spaces = rooms + (kitchen ? 2 : 1) + (bathOptional ? 0 : baths) + floors - 1;
  const perimeter = N.perimeterFactor * Math.sqrt(area * spaces);
  const wallOf = (metres, high) => metres * high * (1 - N.openings);

  const bathFloor = N.bathArea * baths;
  const bathPerimeter = N.perimeterFactor * Math.sqrt(N.bathArea) * baths;
  const walls = Math.round(wallOf(perimeter, height));
  const dryWalls = Math.max(0, walls - tiles.walls);
  const dryFloor = Math.max(0, area - tiles.floor);
  const doors = rooms + baths;
  // плінтуси: по периметру сухих кімнат, пропорційно до ламінату в них
  const [dryArea, dryPerimeter] = bathOptional
    ? [area, perimeter]
    : [area - bathFloor, perimeter - bathPerimeter - doors * N.doorWidth * 2];
  return {
    floor: area,
    bathFloor,
    floorTile: bathFloor,
    drywall: N.drywallStart,
    auxiliary: Math.max(1, area / N.auxiliaryUpTo),
    walls,
    dryWalls,
    paint: dryWalls * PAINT_SHARE[finish],
    wallpaper: dryWalls * (1 - PAINT_SHARE[finish]),
    wallTile: wallOf(bathPerimeter, Math.min(height, N.tileHeight)) + (kitchen ? N.apronArea : 0),
    wetWalls: N.wetZoneWall * baths,
    dryFloor,
    skirting: Math.max(0, dryPerimeter) * dryFloor / dryArea,
    spots: area * N.spotsPerM2,
    cornice: N.corniceWidth * Math.max(1, rooms + (kitchen ? 1 : 0)),
    doors,
    electric: area * electricPerM2,
    plumbing: N.plumbingPerBath * baths + (kitchen ? N.plumbingKitchen : 0),
  };
}

// Кількість пакета: base — наш розрахунок, qty — після кнопок − і +, max — межа здорового глузду.
// base 0 — усе під плиткою: фарбувати нічого, а ламінат можна повернути, забравши плитку (див. setCount).
function countOf({ id, count }, volumes, changes) {
  if (!count) return { base: 1, qty: 1, max: 1 };
  const base = Math.round(volumes[count.measure]);
  const limits = Object.entries(count.max).map(([m, times]) => Math.round(volumes[m] * times));
  const max = Math.max(base, Math.min(...limits));
  if (!base) return { base, qty: 0, max: id === 'floor' ? max : 0 };
  return { base, max, qty: Math.min(max, Math.max(1, base + (changes[id] ?? 0))) };
}

// Людина ввела нову кількість. Підлога одна на двох: ламінат забирає метри в плитки, а плитка — в ламінату
// (спершу ті, які людина вже звільнила кнопкою −). Повертає нові { choice, changes }.
export function setCount(bundles, { choice, changes }, id, wanted) {
  const find = key => bundles.find(b => b.id === key);
  const { base, qty, max } = find(id);
  const n = Math.min(max, Math.max(1, wanted));
  const next = { choice: { ...choice }, changes: { ...changes, [id]: n - base } };
  if (id === 'floor' && n > base) {
    const tile = find('floorTile');
    const left = max - n;
    next.changes.floor = 0;
    if (left > 0) next.changes.floorTile = left - tile.base;
    else next.choice.floorTile = false;
  }
  if (id === 'floorTile' && n > qty) next.changes.floor = giveBack(changes, n - qty);
  return next;
}
export function setOn(bundles, { choice, changes }, id, on) {
  const next = { choice: { ...choice, [id]: on }, changes: { ...changes } };
  if (id === 'floorTile' && on) next.changes.floor = giveBack(changes, bundles.find(b => b.id === id).qty);
  return next;
}
const giveBack = ({ floor = 0 }, m2) => (floor < 0 ? Math.min(0, floor + m2) : floor);

// choice: { [bundleId]: boolean } — що людина сама ввімкнула або вимкнула
// changes: { [bundleId]: число } — на скільки людина збільшила (+) чи зменшила (−) нашу кількість.
// Саме різниця, а не нове число: «мінус 5 м² за шафою» лишається правильним, коли змінили площу квартири.
function bundlesFor(params, choice, changes) {
  const { state, finish, off = [], auxiliaryShare } = params;
  const isUsual = b => !off.includes(b.id) && (!b.states || b.states.includes(state));   // увімкнено без участі людини
  const isOn = b => choice[b.id] ?? isUsual(b);
  const isFull = b => !off.includes(b.id) && !b.only && (!b.states || b.states.includes('bare'));   // повний ремонт з голого бетону

  const untiled = measure(params);
  const tilesWhen = (isIncluded, amounts) => {
    const m2 = id => {
      const bundle = BUNDLES.find(b => b.id === id);
      return isIncluded(bundle) ? countOf(bundle, untiled, amounts).qty : 0;
    };
    return { walls: m2('wallTile'), floor: m2('floorTile') };
  };
  const fullVolumes = measure({ ...params, tiles: tilesWhen(isFull, {}) });
  const volumes = measure({ ...params, tiles: tilesWhen(isOn, changes) });

  const bundles = BUNDLES.filter(b => (!b.only || b.only.includes(state)) && (!b.needs || isOn(BUNDLES.find(n => n.id === b.needs)))).map(b => {
    const { base, qty, max } = countOf(b, volumes, changes);
    const qtyOf = w => {
      if (w.whole) return volumes[w.measure];
      const ours = Math.round(volumes[w.measure]);
      return w.fixed ? Math.min(ours, qty) : Math.round(base && ours * qty / base);
    };
    const works = WORKS.filter(w => w.bundle === b.id)
      .map(w => ({ ...w, qty: qtyOf(w) }))
      .filter(w => w.qty > 0)
      .map(w => ({ ...w, sum: w.price * w.qty, on: !w.option || (choice[w.option] ?? !off.includes(w.option)) }));
    return {
      id: b.id,
      name: b.name[finish] ?? b.name,
      base,
      qty,
      max,
      unit: b.count?.unit,
      on: isOn(b),
      sum: works.reduce((s, w) => s + (w.on ? w.sum : 0), 0),
      needs: b.needs,
      onWalls: b.onWalls,
      byVolume: b.byVolume,
      works,
    };
  });
  // Підсобні — та сама частка від повного ремонту за будь-якого стану: за однакову роботу вони однакові
  const others = bundles.filter(b => !b.byVolume);
  const fullIds = BUNDLES.filter(b => !b.byVolume && isFull(b)).map(b => b.id);
  const fullSum = WORKS.filter(w => fullIds.includes(w.bundle) && !off.includes(w.option))
    .reduce((s, w) => s + w.price * Math.round(fullVolumes[w.measure]), 0);
  const shareOf = b => (auxiliaryShare ? Math.min(1, totalOf(others) * auxiliaryShare / b.sum) : Math.min(1, totalOf(others) / fullSum));
  return bundles.map(b => (b.byVolume ? { ...b, share: shareOf(b), sum: b.sum * shareOf(b) } : b));
}

// extras: { design: { on, m2 }, furniture: { on, m2 } }; rate — гривень за долар
function extrasFor(extras, rate) {
  return Object.entries(EXTRAS).map(([id, x]) => {
    const { on = false, m2 = 0 } = extras[id] ?? {};
    const usd = m2 * x.usdPerM2;
    return { id, name: x.name, on, m2, usd, sum: usd * rate, from: x.from, to: x.to };
  });
}
const totalOf = bundles => bundles.reduce((s, b) => s + (b.on ? b.sum : 0), 0);

export function estimate(params, { choice = {}, changes = {}, extras = {}, rate = 0 } = {}) {
  const bundles = bundlesFor(params, choice, changes);
  // «Ще не знаю»: вилка від дешевшого варіанта (шпалери) до дорожчого (фарба)
  // (у гаражі дешевша фарба, тому порядок визначаємо за сумою)
  const [low, high] = params.finish === 'unknown'
    ? ['wallpaper', 'paint'].map(finish => totalOf(bundlesFor({ ...params, finish }, choice, changes))).sort((a, b) => a - b)
    : [totalOf(bundles), totalOf(bundles)];
  const more = extrasFor(extras, rate);
  const extraSum = edge => more.reduce((s, x) => s + (x.on ? x.sum * edge(x) : 0), 0);
  return {
    bundles,
    extras: more,
    total: totalOf(bundles) + extraSum(() => 1),
    from: roundTo(low * SPREAD.from + extraSum(x => x.from)),
    to: roundTo(high * SPREAD.to + extraSum(x => x.to)),
  };
}

function roundTo(n) {
  const step = n >= 100000 ? 5000 : 500;
  return Math.round(n / step) * step;
}
