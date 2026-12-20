// Pakistan research hubs (20 Dec 2026 research-add phase).
// Shared data for the five new Pakistan pages built from the 30 Nov
// 2026 Ahrefs priority sheet: prayer-times hub, silver rate, USD to
// PKR converter, gold rate hub, petrol price. City coordinates are
// the repo's own canonical values (prayer-keywords.ts CITY_COORDS /
// LIVE_CITY_COORDS) plus standard geographic coordinates for Quetta,
// Sialkot and Sargodha, which have keyword demand but no city page
// yet. Petrol figures are the OGRA-notified prices verified 20 Dec
// 2026 from multiple reports of the same notification; there is no
// live OGRA API, so the page bakes these with source + date and the
// refresh path is a rebuild after each notification (see report).

export interface HubCity {
  slug: string;
  name: string;
  lat: number;
  lng: number;
  /** Published prayer-times page, when one exists. */
  prayerPath: string | null;
  /** Published city rates (gold) page, when one exists. */
  ratesPath: string | null;
}

export const HUB_CITIES: HubCity[] = [
  { slug: 'lahore', name: 'Lahore', lat: 31.5204, lng: 74.3587, prayerPath: '/pakistan/punjab/lahore/prayer-times', ratesPath: '/pakistan/punjab/lahore/rates' },
  { slug: 'karachi', name: 'Karachi', lat: 24.8608, lng: 67.0104, prayerPath: '/pakistan/sindh/karachi/prayer-times', ratesPath: '/pakistan/sindh/karachi/rates' },
  { slug: 'islamabad', name: 'Islamabad', lat: 33.72148, lng: 73.04329, prayerPath: '/pakistan/islamabad-capital-territory/islamabad/prayer-times', ratesPath: '/pakistan/islamabad-capital-territory/islamabad/rates' },
  { slug: 'peshawar', name: 'Peshawar', lat: 34.008, lng: 71.57849, prayerPath: '/pakistan/khyber-pakhtunkhwa/peshawar/prayer-times', ratesPath: '/pakistan/khyber-pakhtunkhwa/peshawar/rates' },
  { slug: 'multan', name: 'Multan', lat: 30.1978, lng: 71.4711, prayerPath: '/pakistan/punjab/multan/prayer-times', ratesPath: '/pakistan/punjab/multan/rates' },
  { slug: 'faisalabad', name: 'Faisalabad', lat: 31.41554, lng: 73.08969, prayerPath: '/pakistan/punjab/faisalabad/prayer-times', ratesPath: '/pakistan/punjab/faisalabad/rates' },
  { slug: 'rawalpindi', name: 'Rawalpindi', lat: 33.59733, lng: 73.0479, prayerPath: '/pakistan/punjab/rawalpindi/prayer-times', ratesPath: '/pakistan/punjab/rawalpindi/rates' },
  { slug: 'gujranwala', name: 'Gujranwala', lat: 32.15567, lng: 74.18705, prayerPath: null, ratesPath: null },
  { slug: 'quetta', name: 'Quetta', lat: 30.1798, lng: 66.975, prayerPath: null, ratesPath: null },
  { slug: 'sialkot', name: 'Sialkot', lat: 32.4945, lng: 74.5229, prayerPath: null, ratesPath: null },
  { slug: 'sargodha', name: 'Sargodha', lat: 32.0836, lng: 72.6711, prayerPath: null, ratesPath: null },
];

export const HUB_LINKS = [
  { href: '/pakistan/prayer-times', label: 'Prayer times in Pakistan today' },
  { href: '/pakistan/gold-rate', label: 'Gold rate in Pakistan today' },
  { href: '/pakistan/silver-rate', label: 'Silver rate in Pakistan today' },
  { href: '/pakistan/usd-to-pkr', label: 'USD to PKR converter' },
  { href: '/pakistan/petrol-price', label: 'Petrol price in Pakistan today' },
] as const;

// OGRA-notified ex-depot prices, verified 20 Dec 2026. The 18 Dec
// notification cut petrol by Rs 5 to Rs 301 and diesel by Re 1 to
// Rs 314; the Friday notification then held all four prices
// unchanged for 19 to 21 Dec 2026. Sources: OGRA press release as
// reported by Tribune, Pakistan Today, PakObserver and PakWheels,
// cross-checked 20 Dec 2026. No live API exists; refresh = update
// this block after the next notification and rebuild.
export const PETROL_BAKED = {
  effectiveFrom: '18 December 2026',
  heldThrough: '21 December 2026',
  checkedOn: '20 December 2026',
  source:
    'Oil and Gas Regulatory Authority (OGRA) notification, as reported by Tribune and Pakistan Today, cross-checked 20 December 2026',
  prices: [
    { fuel: 'Petrol (Premier Euro 5)', perLitre: 301, previous: 306 },
    { fuel: 'High-speed diesel (HSD)', perLitre: 314, previous: 315 },
    { fuel: 'Kerosene oil', perLitre: 241.41, previous: 241.41 },
    { fuel: 'Light diesel oil', perLitre: 193.61, previous: 193.61 },
  ],
  // Recent notified history, same sources. Dates are the effective
  // dates reported for each revision.
  history: [
    { from: '8 December 2026', petrol: 315, diesel: 341 },
    { from: '9 December 2026', petrol: 315, diesel: 337 },
    { from: '10 December 2026', petrol: 315, diesel: 335 },
    { from: '11 December 2026', petrol: 315, diesel: 332 },
    { from: '12 December 2026', petrol: 313, diesel: 328 },
    { from: '15 December 2026', petrol: 311, diesel: 323 },
    { from: '16 December 2026', petrol: 311, diesel: 319 },
    { from: '17 December 2026', petrol: 306, diesel: 315 },
    { from: '18 December 2026', petrol: 301, diesel: 314 },
  ],
} as const;

// Baked USD/PKR snapshot (20 Dec 2026): the ExchangeRate-API open
// endpoint value the silver page and USD converter baked at that
// build (1 USD = PKR 276.68). Surfaces that cannot fetch at build
// (the country page) start from this dated figure, label it with
// its date, and replace it live in the browser from the same
// endpoint. Never present it as today's rate without the date.
export const USD_PKR_BAKED = {
  rate: 276.68,
  asOf: '20 December 2026',
  source: 'ExchangeRate-API open endpoint',
} as const;

/** Amounts in the USD to PKR keyword family (30 Nov 2026 sheet). */
export const USD_AMOUNTS = [
  1, 5, 10, 13, 20, 25, 30, 39, 40, 50, 100, 180, 220, 250, 300, 450,
  500, 800, 1000, 1100, 1500, 1800, 2000, 2500, 3000, 4500, 5000, 6000,
  10000, 20000, 30000, 50000, 60000, 100000, 1000000,
] as const;

export const fmtPkr = (n: number, digits = 0) =>
  n.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
