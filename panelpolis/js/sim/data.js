// Panelpolis – árak és alapadatok. 1 egység = 1 mező egyszerű út = 50 000 Ft.
export const UNIT_FT = 50000;
export const N = 96;                 // a térkép mérete mezőben
export const DAYS_MONTH = 30, DAYS_YEAR = 360;
export const YEAR_SECONDS = 85;      // egy játékbeli év normál sebességen
export const START_YEAR = 1965, END_YEAR = 2030;
export const START_MONEY = 700;

export const LEVEL_H = 0.28;         // egy szint magassága (1 mező = 10 m)

// Háztípusok. Az ár lépcsőházanként értendő.
export const HOUSES = {
  ln10:  { stairs: 2, w: 4, h: 2, levels: 11, price: 45, cap: 120, months: 2, garage: false, lift: true,  rent: 1 },
  ln4:   { stairs: 2, w: 4, h: 2, levels: 5,  price: 20, cap: 50,  months: 1, garage: false, lift: false, rent: 1 },
  sov1:  { stairs: 2, w: 4, h: 2, levels: 11, price: 60, cap: 120, months: 2, garage: true,  lift: true,  rent: 1 },
  sov2:  { stairs: 2, w: 4, h: 2, levels: 11, price: 60, cap: 120, months: 2, garage: true,  lift: true,  rent: 1 },
  sov3:  { stairs: 2, w: 4, h: 2, levels: 11, price: 60, cap: 120, months: 2, garage: true,  lift: true,  rent: 1 },
  sov4:  { stairs: 2, w: 4, h: 2, levels: 11, price: 60, cap: 120, months: 2, garage: true,  lift: true,  rent: 1 },
  obuda: { stairs: 1, w: 2, h: 2, levels: 11, price: 78, cap: 120, months: 2, garage: true,  lift: true,  rent: 1 },
  t15:   { stairs: 1, w: 2, h: 2, levels: 16, price: 87, cap: 180, months: 3, garage: false, lift: true,  rent: 1 },
  e4:    { stairs: 2, w: 4, h: 2, levels: 5,  price: 50, cap: 50,  months: 1, garage: true,  lift: false, rent: 2 },
};
export const HOUSE_ORDER = ['ln10', 'ln4', 'sov1', 'sov2', 'sov3', 'sov4', 'obuda', 't15', 'e4'];

// Egyéb épületek (teljes ár). aura: a közeli házak elégedettségét emeli [kulcs, érték, sugár]; cap: ennyi lépcsőházat lát el;
// safe: közbiztonsági pont; up: havi fenntartás; tax: havi adóbevétel teljes forgalomnál; from: ettől az évtől építhető.
export const OTHERS = {
  tower:   { w: 1, h: 1, price: 40,  months: 1, up: 0.4 },
  treat:   { w: 3, h: 3, price: 280, months: 3, up: 2.5 },
  waste:   { w: 4, h: 3, price: 150, months: 4, up: 1.2, nuis: [8, 8] },
  shop:    { w: 2, h: 2, price: 60,  months: 2, aura: ['shop', 6, 12], tax: 2.2, shopK: 1 },
  market:  { w: 2, h: 2, price: 35,  months: 1, aura: ['shop', 4, 12], tax: 1.4, shopK: 1 },
  plaza:   { w: 6, h: 4, price: 500, months: 8, aura: ['shop', 7, 22], tax: 22, from: 1995 },
  souvenir:{ w: 1, h: 1, price: 25,  months: 1, tax: 0.6, from: 1978, shopK: 1 },
  kg:      { w: 3, h: 2, price: 90,  months: 2, cap: ['kg', 10], up: 0.5 },
  school:  { w: 4, h: 3, price: 180, months: 4, cap: ['school', 20], up: 1.0 },
  elder:   { w: 3, h: 2, price: 150, months: 3, up: 0.8, aura: ['cult', 2, 15] },
  hall:    { w: 4, h: 3, price: 360, months: 6, up: 1.2, aura: ['hall', 3, 18], safe: 3 },
  foci:    { w: 3, h: 2, price: 45,  months: 1, up: 0.1, aura: ['foci', 2, 10], safe: 2 },
  gym:     { w: 2, h: 1, price: 27,  months: 1, up: 0.05, safe: 3 },
  dog:     { w: 2, h: 2, price: 45,  months: 1, up: 0.05, aura: ['dog', 2, 10] },
  police:  { w: 3, h: 2, price: 150, months: 3 },
  hospital:{ w: 5, h: 3, price: 400, months: 8, cap: ['health', 100], up: 2.5, needStairs: 5 },
  clinic:  { w: 2, h: 2, price: 90,  months: 2, cap: ['health', 20], up: 0.6 },
  fire:    { w: 3, h: 2, price: 188, months: 3, up: 0.9, aura: ['fire', 2, 25] },
  culture: { w: 4, h: 3, price: 390, months: 6, up: 1.0, tax: 1.2, aura: ['cult', 4, 20], safe: 3 },
  church:  { w: 3, h: 3, price: 480, months: 12, aura: ['cult', 6, 22], safe: 4 },
  library: { w: 3, h: 2, price: 240, months: 3, up: 0.5, aura: ['cult', 2, 16], safe: 1 },
  play:    { w: 2, h: 2, price: 20,  months: 1, up: 0.05, aura: ['play', 3, 8] },
  fountain:{ w: 2, h: 2, price: 20,  months: 1, up: 0.1, aura: ['fountain', 2, 8] },
  funpark: { w: 6, h: 5, price: 300, months: 6, up: 1.0, tax: 5.5, aura: ['fun', 4, 26] },
  wind:    { w: 1, h: 1, price: 150, months: 2, up: 0.2, from: 1995, power: 450, nuis: [5, 8] },
  solarp:  { w: 3, h: 2, price: 120, months: 2, up: 0.1, from: 1995, power: 320 },
  geo:     { w: 3, h: 3, price: 600, months: 8, up: 1.0, from: 2000, power: 1600, heat: 1 },
  reservoir:{ w: 6, h: 6, price: 840, months: 6, up: 1.5, from: 1984, aura: ['fountain', 3, 12] },
  nbA:     { w: 1, h: 1, price: 20, months: 0, auto: 1 },   // szomszédok: kertes ház, lepusztult ház, viskó
  nbB:     { w: 1, h: 1, price: 20, months: 0, auto: 1 },
  nbC:     { w: 1, h: 1, price: 20, months: 0, auto: 1 },
  fish:    { w: 1, h: 1, price: 15, months: 1, tax: 0.5, aura: ['dog', 3, 8], shopK: 1 },
  mstop:   { w: 1, h: 1, price: 13,  months: 3, up: 0.3 },
  parkhouse:{ w: 2, h: 2, price: 120, months: 4, up: 0.4, from: 1992, cars: 240 },
};

export const PRICE = {
  rail: 2.5, railResv: 1.5, metro: 20, walk: 0.3, bike: 0.75, resv: 0.3, tstop: 1, tend: 10, light: 2, rb3: 6, rb5: 12, sign: 0,
  linkTram: 62.5, linkMetro: 500,   // városi bekötés: 25 mezőnyi vonal ára
  road: 1, road4: 2.2, pipe: 0.5, tunnel: 8, blast: 4, dike: 3, quay: 3, bridgeK: 3, bikeBridgeK: 10, rockClear: 6, tree: 0.2, park: 2, lotD: 0, lotG: 0.6, lotA: 1.3,
  repair: 2.5,             // csőtörés javítása: 5 mező vízvezeték ára
  insulation: 0.15,        // jobb szigetelés felára
  demolish: 0.10,          // bontás: az építési ár 10%-a
  subsidy: 0.75,           // állami lakásépítési keret 1965–1989
  subsidyUntil: 1989,
};

// Havi gazdaság (egységben).
export const ECON = {
  rent: 0.018,             // lakbér lakónként
  road: 0.012, road4: 0.026, pipe: 0.006, lot: 0.003, park: 0.01,
  // lakónkénti költségek 60%-os csúszkaállásnál
  water: 0.0015, trash: 0.002, culture: 0.001, health: 0.0012, police: 0.0008, guard: 0.0006, policeBase: 1.2,
  interest: 0.08,          // éves hitelkamat
  loanStep: 100,
  feeFt: 100, carsPerTile: 4, garageCars: 8, lotRadius: 6,
};
// Forgalom: egy mező ennyi autóutat bír el torlódás nélkül
export const TRAFFIC = { cap1: 150, cap2: 400, trips: 0.35, junction: 0.65, light: 0.9, rb: 1.25, works: 0.5, railOnRoad: 0.7 };
// Közösségi közlekedés: hatósugár, legnagyobb utasarány, költségszorzó
export const TRANSIT = { tram: { r: 8, share: 0.28, k: 1 }, metro: { r: 12, share: 0.42, k: 3 } };
export const TRANSIT0 = { from: 5, to: 23, head: 10, stopClean: 60, vehClean: 60, price: 40, pause: false };
// Korszakok és felújítás
export const ERA = {
  garageShop: 1980, neighbors: 1985, privat: 1990, ads: 1990, power: 1995, reno: 2001, lift: 2003, elderly: 2015, heat: 2018,
  renoK: 0.5, renoState: 1 / 3, solarK: 0.25, maintK: 0.15, liftK: 0.25, privK: 0.5, privOwn: 0.2, gshop: 10, adInc: 0.15, maintAge: 30,
};
export function energyPrice(year) { return year < ERA.power ? 0 : 0.0015 + (Math.min(year, 2030) - ERA.power) * 0.00015; }   // egység / lakó / hó
export const JOBS = { plaza: 250, hospital: 150, school: 40, kg: 20, culture: 30, hall: 25, funpark: 40, shop: 15, market: 12, police: 30, clinic: 25, fire: 25, library: 10, elder: 30, waste: 30, treat: 15, geo: 20, souvenir: 3, parkhouse: 4 };
export const PASTEL = ['#f2c9a0', '#f4e3a1', '#bfe0b0', '#a9d6d9', '#b9c8ee', '#e6bcd6', '#f3b8a8', '#d7e6a3'];
export const BUDGET0 = { road: 60, pipe: 60, trash: 60, culture: 60, health: 60, police: 60, guard: 0, tax: 30 };
export const BUDGET_KEYS = ['road', 'pipe', 'trash', 'culture', 'health', 'police', 'guard', 'tax'];
// figyelmeztető ablakok: a csúszka ennyi alatt fél évig
export const ALERT_LOW = { road: 30, trash: 28, culture: 30, health: 35, police: 32 };
export function carRate(year) { const p = [[1965, 0.03], [1980, 0.12], [1990, 0.22], [2000, 0.30], [2015, 0.36], [2030, 0.40]]; for (let i = 1; i < p.length; i++) if (year <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (year - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return 0.4; }

export const STAIR_COLORS = ['#d9534f', '#e8a23a', '#3f8fd6', '#4caf6e', '#8e6bd1', '#d66aa8', '#2fb3a8', '#c9b93c'];

export const ENTRY = { roadY: 48, pipeY: 50, len: 6 };   // bekötőút és fővezeték a város (nyugat) felől

export function defOf(type) { return HOUSES[type] || OTHERS[type]; }
export function isHouse(type) { return !!HOUSES[type]; }
export function buildPrice(type, ins) {
  const h = HOUSES[type];
  if (h) return h.price * h.stairs * (ins ? 1 + PRICE.insulation : 1);
  return OTHERS[type].price;
}
