// lib/api/cityData.ts
// All API calls for the City Main Page (23 sections)
// Uses ISR - called server-side at build/revalidate time

import { getGoldSpot, getGoldPkr, getUsdPkrRate, TROY_OZ_GRAMS } from '@/lib/gold';
import { fetchSilverRates, type SilverRates } from './rates';
import { calculatePrayerTimes } from '@/lib/prayer-calc';
import { wmoCondition } from './weather';
import { fetchWithTimeout } from '../fetch-timeout';

export interface CityParams {
  city: string;
  country: string;
  province: string;
  lat: number;
  lon: number;
  countryCode: string; // e.g. "PK"
  timezone: string;    // e.g. "Asia/Karachi"
}

// ─── 1. WEATHER ───────────────────────────────────────────────────────────────
// Static conversion (20 Dec 2026): keyless Open-Meteo, mapped onto the
// shape the city page already reads. Live in the browser on weather
// surfaces and baked as the SEO snapshot at build; no API key needed.
async function openMeteoCurrentHourly(lat: number, lon: number) {
  const res = await fetchWithTimeout(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m' +
      '&hourly=temperature_2m,weather_code&forecast_days=2&timezone=auto',
    { next: { revalidate: 3600 } } as RequestInit,
  );
  if (!res.ok) return null;
  return res.json();
}

export async function fetchWeather(lat: number, lon: number) {
  try {
    const data = await openMeteoCurrentHourly(lat, lon);
    const cur = data?.current;
    if (!cur) return null;
    return {
      main: {
        temp: cur.temperature_2m,
        feels_like: cur.apparent_temperature,
        humidity: Math.round(cur.relative_humidity_2m ?? 0),
      },
      wind: { speed: (cur.wind_speed_10m ?? 0) / 3.6 },
      weather: [{ main: wmoCondition(cur.weather_code), description: wmoCondition(cur.weather_code) }],
    };
  } catch { return null; }
}

export async function fetchHourlyForecast(lat: number, lon: number) {
  try {
    const data = await openMeteoCurrentHourly(lat, lon);
    const times: string[] = data?.hourly?.time ?? [];
    if (!times.length) return null;
    const now = Date.now();
    let start = times.findIndex((t) => new Date(t).getTime() >= now - 3600_000);
    if (start < 0) start = 0;
    const list = times.slice(start, start + 8).map((t, j) => {
      const i = start + j;
      const cond = wmoCondition(data.hourly.weather_code?.[i]);
      return {
        dt: Math.floor(new Date(t).getTime() / 1000),
        dt_txt: t.replace('T', ' '),
        main: { temp: data.hourly.temperature_2m?.[i] },
        weather: [{ main: cond, description: cond }],
        sys: { pod: 'd' },
      };
    });
    return { list };
  } catch { return null; }
}

// ─── 2. SUN / MOON ────────────────────────────────────────────────────────────
export async function fetchSunMoon(lat: number, lon: number) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const res = await fetchWithTimeout(
      `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lon}&date=${today}&formatted=0`,
      { next: { revalidate: 86400 } }
    );
    if (!res.ok) return null;
    return res.json();
  } catch { return null; }
}

// ─── 3. PRAYER TIMES ──────────────────────────────────────────────────────────
// Computed locally (solar formula, Karachi method, Hanafi) for the
// current date — baked at build, recomputed in the browser where the
// client prayer components run. Never a stale baked timetable.
export async function fetchPrayerTimes(lat: number, lon: number) {
  const timings = calculatePrayerTimes(new Date(), lat, lon, 1, 1);
  return { code: 200, data: { timings } };
}

// ─── 4. GOLD & METAL RATES ───────────────────────────────────────────────────
// Canonical spot (F4): gold-api.com XAU via the shared helper in
// src/lib/gold.ts — the same spot every other surface reads, with the
// source's own `updatedAt`. The goldapi.io call and the
// NEXT_PUBLIC_METAL_KEY dependency are retired: no surface silently
// switches source when a key lapses. Fallback (inside the helper):
// CoinGecko PAX Gold, so a gold-api outage degrades to today's
// behaviour instead of the "Gold rates loading..." placeholder.
// Return shape is unchanged for the city page (price, price_gram_24k,
// currency, source) plus the spot's `updatedAt`.
export async function fetchGoldRates(currency = 'PKR') {
  if (currency === 'USD') {
    const spot = await getGoldSpot();
    if (!spot) return null;
    return {
      price: spot.priceUsdPerOz,
      price_gram_24k: spot.priceUsdPerOz / TROY_OZ_GRAMS,
      currency,
      source: spot.source,
      updatedAt: spot.updatedAt,
    };
  }
  const pkr = await getGoldPkr();
  if (!pkr) return null;
  return {
    price: pkr.perOz,
    price_gram_24k: pkr.perGram,
    currency,
    source: pkr.source,
    updatedAt: pkr.updatedAt,
  };
}

// ─── 4b. GOLD 24H CHANGE + SILVER ─────────────────────────────────────────────
// The city page's gold headline stays the canonical spot above. The 24h
// change percent comes from the SAME CoinGecko PAX Gold market series the
// /rates page uses for its change figure (gold-api publishes no change),
// so the two surfaces can never disagree about the direction of the move.
// Silver spot is gold-api XAG via the rates module's helper, converted at
// the same keyless USD/PKR rate the gold helper itself uses.
export async function fetchGoldChangePercent(): Promise<number | null> {
  try {
    const res = await fetchWithTimeout(
      'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=pax-gold',
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;
    const m = (await res.json())?.[0];
    return typeof m?.price_change_percentage_24h === 'number'
      ? m.price_change_percentage_24h
      : null;
  } catch { return null; }
}

export async function fetchSilverPkr(): Promise<SilverRates | null> {
  try {
    const rate = await getUsdPkrRate();
    if (!rate) return null;
    return fetchSilverRates(rate, 'PKR', 'PKR ');
  } catch { return null; }
}

// ─── 5. CRYPTO (CoinGecko - no key) ──────────────────────────────────────────
export async function fetchCrypto() {
  try {
    const res = await fetchWithTimeout(
      'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,tether&vs_currencies=usd,pkr',
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;
    return res.json();
  } catch { return null; }
}

// ─── 6. NEWS ──────────────────────────────────────────────────────────────────
export async function fetchCityNews(city: string, country: string) {
  try {
    const query = encodeURIComponent(`${city} ${country}`);
    const res = await fetchWithTimeout(
      `https://gnews.io/api/v4/search?q=${query}&lang=en&max=10&token=${process.env.NEXT_PUBLIC_GNEWS_KEY}`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;
    return res.json();
  } catch { return null; }
}

// ─── 7. SPORTS ────────────────────────────────────────────────────────────────
export async function fetchSports(countryCode: string) {
  try {
    const res = await fetchWithTimeout(
      `https://www.thesportsdb.com/api/v1/json/123/search_all_leagues.php?c=${countryCode}&s=Cricket`,
      { next: { revalidate: 86400 } }
    );
    if (!res.ok) return null;
    return res.json();
  } catch { return null; }
}

// ─── 8. WIKIPEDIA CITY INFO ───────────────────────────────────────────────────
export async function fetchWikiSummary(city: string) {
  try {
    const res = await fetchWithTimeout(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(city)}`,
      { next: { revalidate: 2592000 } } // 30 days
    );
    if (!res.ok) return null;
    return res.json();
  } catch { return null; }
}

// ─── 9. FAMOUS PEOPLE ─────────────────────────────────────────────────────────
export async function fetchFamousPersonalities(city: string) {
  try {
    const res = await fetchWithTimeout(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=notable+people+born+in+${encodeURIComponent(city)}&srlimit=7&format=json&origin=*`,
      { next: { revalidate: 2592000 } }
    );
    if (!res.ok) return null;
    return res.json();
  } catch { return null; }
}

// ─── 10. FAMOUS PLACES ────────────────────────────────────────────────────────
export async function fetchFamousPlaces(city: string) {
  try {
    const res = await fetchWithTimeout(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=famous+landmarks+${encodeURIComponent(city)}&srlimit=6&format=json&origin=*`,
      { next: { revalidate: 2592000 } }
    );
    if (!res.ok) return null;
    return res.json();
  } catch { return null; }
}

// ─── 11. ECONOMY (World Bank) ─────────────────────────────────────────────────
// PC1 fix: the city-main snapshot reads from the SAME canonical cached
// dataset as the economy page (getCountryEconomy). The old per-indicator
// `mrv=1` fetches used a different selection rule and a 30-day cache, so
// the snapshot and the economy page could show different vintages of
// the same country's figures. Return shape is unchanged for the page.
export async function fetchEconomy(countryCode: string) {
  try {
    const { getCountryEconomy } = await import('./worldbank');
    const eco = await getCountryEconomy(countryCode);
    return {
      'NY.GDP.PCAP.CD': eco.values.gdpPerCapita?.value ?? null,
      'FP.CPI.TOTL.ZG': eco.values.inflation?.value ?? null,
      'SL.UEM.TOTL.ZS': eco.values.unemployment?.value ?? null,
    } as Record<string, unknown>;
  } catch { return null; }
}

// ─── 12. EMERGENCY CONTACTS ───────────────────────────────────────────────────
export async function fetchEmergencyContacts(countryCode: string) {
  try {
    const res = await fetchWithTimeout(
      `https://emergencynumberapi.com/api/country/${countryCode}`,
      { next: { revalidate: 2592000 } }
    );
    if (!res.ok) return null;
    return res.json();
  } catch { return null; }
}

// ─── 13. AIR QUALITY ──────────────────────────────────────────────────────────
export async function fetchAirQuality(lat: number, lon: number) {
  if (!process.env.NEXT_PUBLIC_OPENWEATHER_KEY) return null;
  try {
    const res = await fetchWithTimeout(
      `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${process.env.NEXT_PUBLIC_OPENWEATHER_KEY}`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;
    return res.json();
  } catch { return null; }
}

// ─── 14. CURRENCY RATES ───────────────────────────────────────────────────────
export async function fetchCurrencyRates(base = 'USD') {
  try {
    // Keyless endpoint (static conversion): no exchange key required.
    const res = await fetchWithTimeout(
      `https://open.er-api.com/v6/latest/${base}`,
      { next: { revalidate: 86400 } } as RequestInit
    );
    if (!res.ok) return null;
    return res.json();
  } catch { return null; }
}

// ─── 15. HOLIDAYS ─────────────────────────────────────────────────────────────
export async function fetchHolidays(countryCode: string) {
  try {
    const year = new Date().getFullYear();
    const res = await fetchWithTimeout(
      `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`,
      { next: { revalidate: 86400 } }
    );
    if (!res.ok) return null;
    return res.json();
  } catch { return null; }
}

// ─── MASTER FETCH — all data for city page ────────────────────────────────────
export async function fetchAllCityData(params: CityParams) {
  const { city, country, lat, lon, countryCode } = params;

  const [
    weather,
    hourlyForecast,
    sunMoon,
    prayerTimes,
    goldRates,
    goldChange,
    silver,
    crypto,
    news,
    sports,
    wikiSummary,
    economy,
    emergencyContacts,
    airQuality,
    currencyRates,
    holidays,
  ] = await Promise.allSettled([
    fetchWeather(lat, lon),
    fetchHourlyForecast(lat, lon),
    fetchSunMoon(lat, lon),
    fetchPrayerTimes(lat, lon),
    fetchGoldRates('PKR'),
    fetchGoldChangePercent(),
    fetchSilverPkr(),
    fetchCrypto(),
    fetchCityNews(city, country),
    fetchSports(countryCode),
    fetchWikiSummary(city),
    fetchEconomy(countryCode),
    fetchEmergencyContacts(countryCode),
    fetchAirQuality(lat, lon),
    fetchCurrencyRates('USD'),
    fetchHolidays(countryCode),
  ]);

  const getValue = (result: PromiseSettledResult<unknown>) =>
    result.status === 'fulfilled' ? result.value : null;

  // Attach the 24h change to the gold object the page already reads, so
  // the section can show today's movement next to the canonical price.
  const goldBase = getValue(goldRates) as Record<string, unknown> | null;
  const goldChangePct = getValue(goldChange) as number | null;

  return {
    weather: getValue(weather),
    hourlyForecast: getValue(hourlyForecast),
    sunMoon: getValue(sunMoon),
    prayerTimes: getValue(prayerTimes),
    goldRates:
      goldBase && goldChangePct !== null
        ? { ...goldBase, change_percent_24h: goldChangePct }
        : goldBase,
    silver: getValue(silver),
    crypto: getValue(crypto),
    news: getValue(news),
    sports: getValue(sports),
    wikiSummary: getValue(wikiSummary),
    economy: getValue(economy),
    emergencyContacts: getValue(emergencyContacts),
    airQuality: getValue(airQuality),
    currencyRates: getValue(currencyRates),
    holidays: getValue(holidays),
  };
}

// ─── PER-DOMAIN BUNDLES (city page streaming, 4 Nov 2026) ────────────────────
// fetchAllCityData above resolves only when the SLOWEST of its 16 fetches
// settles, and the city page used to await it before rendering a single
// byte. These getters give each live panel of the city page its own data
// domain, so the page shell streams immediately and every panel renders
// as soon as ITS data lands. Semantics are identical to fetchAllCityData:
// the same fetchers, settled individually, value-or-null, and the same
// gold + 24h-change merge. None of these getters ever rejects.
// (Sports and wikiSummary are deliberately absent: the city main page
// fetches them today but renders neither — its sports section is a link
// card and the wiki extract is unused in the page body.)

const settledValue = (result: PromiseSettledResult<unknown>) =>
  result.status === 'fulfilled' ? result.value : null;

export interface CityWeatherBundle {
  weather: unknown;
  hourlyForecast: unknown;
  airQuality: unknown;
}

export async function getCityWeatherBundle(params: CityParams): Promise<CityWeatherBundle> {
  const { lat, lon } = params;
  const [weather, hourlyForecast, airQuality] = await Promise.allSettled([
    fetchWeather(lat, lon),
    fetchHourlyForecast(lat, lon),
    fetchAirQuality(lat, lon),
  ]);
  return {
    weather: settledValue(weather),
    hourlyForecast: settledValue(hourlyForecast),
    airQuality: settledValue(airQuality),
  };
}

// The single-fetcher getters below guard with try/catch on purpose:
// several fetchers in this file `return res.json()` without awaiting it
// inside their own try block, so a body-parse rejection escapes their
// local catch. fetchAllCityData always masked that via allSettled;
// these guards restore exactly that value-or-null behaviour per domain.
export async function getCitySunMoonData(params: CityParams): Promise<unknown> {
  try { return await fetchSunMoon(params.lat, params.lon); } catch { return null; }
}

export async function getCityPrayerData(params: CityParams): Promise<unknown> {
  try { return await fetchPrayerTimes(params.lat, params.lon); } catch { return null; }
}

export interface CityRatesBundle {
  goldRates: unknown;
  silver: unknown;
  crypto: unknown;
  currencyRates: unknown;
}

export async function getCityRatesBundle(params: CityParams): Promise<CityRatesBundle> {
  void params;
  const [goldRates, goldChange, silver, crypto, currencyRates] = await Promise.allSettled([
    fetchGoldRates('PKR'),
    fetchGoldChangePercent(),
    fetchSilverPkr(),
    fetchCrypto(),
    fetchCurrencyRates('USD'),
  ]);
  const goldBase = settledValue(goldRates) as Record<string, unknown> | null;
  const goldChangePct = settledValue(goldChange) as number | null;
  return {
    goldRates:
      goldBase && goldChangePct !== null
        ? { ...goldBase, change_percent_24h: goldChangePct }
        : goldBase,
    silver: settledValue(silver),
    crypto: settledValue(crypto),
    currencyRates: settledValue(currencyRates),
  };
}

export async function getCityNewsData(params: CityParams): Promise<unknown> {
  try { return await fetchCityNews(params.city, params.country); } catch { return null; }
}

export async function getCityEconomyData(params: CityParams): Promise<unknown> {
  try { return await fetchEconomy(params.countryCode); } catch { return null; }
}

export async function getCityEmergencyData(params: CityParams): Promise<unknown> {
  try { return await fetchEmergencyContacts(params.countryCode); } catch { return null; }
}

export async function getCityHolidaysData(params: CityParams): Promise<unknown> {
  try { return await fetchHolidays(params.countryCode); } catch { return null; }
}
