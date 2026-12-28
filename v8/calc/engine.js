// Розрахунок без прив'язки до сторінки: параметри квартири → обсяги → суми.
import { BUNDLES, WORKS, EXTRAS, NORMS as N, SPREAD } from './prices.js?v=20261229-0134-15';

const PAINT_SHARE = { wallpaper: 0, unknown: 0.5, paint: 1 };

export function measure({ area, rooms, baths, finish, height }) {
  // Стіни: rooms кімнат + кухня + коридор + санвузли; що більше приміщень, то більше стін.
  const spaces = rooms + 2 + baths;
  const perimeter = N.perimeterFactor * Math.sqrt(area * spaces);
  const wallOf = (metres, high) => metres * high * (1 - N.openings);

  const bathFloor = N.bathArea * baths;
  const bathPerimeter = N.perimeterFactor * Math.sqrt(N.bathArea) * baths;
  const walls = wallOf(perimeter, height);
  const bathWalls = wallOf(bathPerimeter, Math.min(height, N.tileHeight));
  const dryWalls = walls - bathWalls;
  const doors = rooms + baths;
  return {
    floor: area,
    bathFloor,
    drywall: N.drywallStart,
    auxiliary: Math.max(1, area / N.auxiliaryUpTo),
    walls,
    dryWalls,
    paint: dryWalls * PAINT_SHARE[finish],
    wallpaper: dryWalls * (1 - PAINT_SHARE[finish]),
    tile: bathWalls + bathFloor + N.apronArea,
    waterproof: bathFloor + N.wetZoneWall * baths,
    dryFloor: area - bathFloor,
    skirting: perimeter - bathPerimeter - doors * N.doorWidth * 2,
    doors,
    electric: area * N.electricPerM2,
    plumbing: N.plumbingPerBath * baths + N.plumbingKitchen,
  };
}

// choice: { [bundleId]: boolean } — що людина сама ввімкнула або вимкнула
// changes: { [bundleId]: число } — на скільки людина збільшила (+) чи зменшила (−) нашу кількість.
// Саме різниця, а не нове число: «мінус 5 м² за шафою» лишається правильним, коли змінили площу квартири.
function bundlesFor(params, choice, changes) {
  const volumes = measure(params);
  return BUNDLES.filter(b => !b.only || b.only.includes(params.state)).map(b => {
    const base = b.count ? Math.round(volumes[b.count.measure]) : 1;
    const qty = b.count ? Math.max(1, base + (changes[b.id] ?? 0)) : 1;
    const works = WORKS.filter(w => w.bundle === b.id)
      .map(w => ({ ...w, qty: w.whole ? volumes[w.measure] : Math.round(Math.round(volumes[w.measure]) * (w.fixed ? 1 : qty / base)) }))
      .filter(w => w.qty > 0);
    return {
      id: b.id,
      name: b.name[params.finish] ?? b.name,
      base,
      qty,
      unit: b.count?.unit,
      on: choice[b.id] ?? (!b.states || b.states.includes(params.state)),
      sum: works.reduce((s, w) => s + w.price * w.qty, 0),
      works,
    };
  });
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
  const [low, high] = params.finish === 'unknown'
    ? ['wallpaper', 'paint'].map(finish => totalOf(bundlesFor({ ...params, finish }, choice, changes)))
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
