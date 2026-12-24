import { fetchWithTimeout } from './fetch-timeout';
// ─────────────────────────────────────────────────────────────────────────────
// Canonical gold spot (F4) — ONE shared helper for every gold surface.
// Headline spot: gold-api.com GET /price/XAU — true bullion spot,
// keyless, publishing its own `updatedAt`, so every surface can show
// the same figure and the same "as of" time. Fallback: CoinGecko PAX
// Gold (the feed every surface used before this change) — a gold-api
// outage degrades to today's behaviour, never a blank. gold-api
// publishes spot only: no 24h change, no history. Those two figures on
// /rates keep coming from CoinGecko's PAXG series (src/lib/apis/rates.ts)
// and are labelled as that series there — the one honest exception.
// PKR conversion uses the ExchangeRate-API open endpoint (keyless),
// the same USD/PKR rate the tickers and /rates already use.
// One calculation everywhere: per-gram = per-oz / 31.1035;
// per-tola = per-gram × 11.6638 (the troy-derived tola mass).
// Server fetches share one 300s cache window, so surfaces rendered
// within that window read the identical spot.
// Usable server-side AND client-side (the rates/snapshot clients
// already fetch these same public endpoints from the browser).
// ─────────────────────────────────────────────────────────────────────────────

export const TROY_OZ_GRAMS = 31.1035;
export const TOLA_GRAMS = 11.6638;

// ── One nisab, site-wide (Batch A7, 22 Dec 2026) ────────────────────
// Gold nisab: 7.5 tola = 87.48g. Silver nisab: 52.5 tola. Every
// surface that states a nisab uses these figures and no other
// (the rates client already used 87.48g; the prayer template's
// 595g/85g wording is a separate file, fixed by its owner).
export const NISAB_GOLD_TOLA = 7.5;
export const NISAB_GOLD_GRAMS = 87.48;
export const NISAB_SILVER_TOLA = 52.5;

// ── Baked APGJSA sarafa headline (Batch A6, 22 Dec 2026) ────────────
// The Pakistan headline rate is the All-Pakistan Gems and Jewellers
// Sarafa Association (APGJSA) daily announced rate, baked here with
// its date like the petrol price, NOT the international spot
// conversion (which ran about 2.2% below sarafa on 20 Dec 2026).
// The spot conversion stays on the pages as a second, labelled line.
// REFRESH RUNBOOK: when a newer APGJSA rate is announced, update ALL
// figures and the date together from a named report of the APGJSA
// bulletin (Business Recorder / APP / ProPakistani), then rebuild.
// Never relabel a stale bake as "today": pages print the date below
// beside the figure, so an old bake reads as old, not as current.
// 23 Dec 2026 bulletin: gold Rs382,736/tola (up Rs1,100 from
// Rs381,636 on 22 Dec), 10g Rs328,134; silver Rs4,605/tola,
// 10g Rs3,948 (converted). Latest announced APGJSA rate as of
// the morning of 24 Dec 2026, cross-checked across two reports.
export const SARAPA_BAKED = {
  isoDate: '2026-12-23',
  dateLabel: '23 December 2026',
  gold24kPerTola: 382736,
  gold24kPer10g: 328134,
  silverPerTola: 4605,
  silverPer10g: 3948,
  source:
    'All-Pakistan Gems and Jewellers Sarafa Association (APGJSA) daily rate announced on 23 December 2026',
  sourceUrl: 'https://expresspakistan.pk/gold-rate-pakistan-today/',
} as const;

export type GoldSpotSource = 'gold-api-xau' | 'coingecko-pax-gold';

export interface GoldSpot {
  priceUsdPerOz: number;
  updatedAt: string;
  source: GoldSpotSource;
}

export interface GoldPkr {
  perOz: number;
  perGram: number;
  perTola: number;
  updatedAt: string;
  source: GoldSpotSource;
}

async function jget(url: string): Promise<any | null> {
  try {
    const res = await fetchWithTimeout(url, {
      next: { revalidate: 300 },
    } as RequestInit);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function getGoldSpot(): Promise<GoldSpot | null> {
  const d = await jget('https://api.gold-api.com/price/XAU');
  const spot = typeof d?.price === 'number' ? d.price : null;
  if (spot) {
    return {
      priceUsdPerOz: spot,
      updatedAt: typeof d?.updatedAt === 'string' ? d.updatedAt : new Date().toISOString(),
      source: 'gold-api-xau',
    };
  }
  // Fallback (today's behaviour): PAX Gold token price in USD.
  const cg = await jget('https://api.coingecko.com/api/v3/simple/price?ids=pax-gold&vs_currencies=usd');
  const pax = cg?.['pax-gold']?.usd;
  if (typeof pax !== 'number') return null;
  return { priceUsdPerOz: pax, updatedAt: new Date().toISOString(), source: 'coingecko-pax-gold' };
}

export async function getUsdPkrRate(): Promise<number | null> {
  const fx = await jget('https://open.er-api.com/v6/latest/USD');
  const r = fx?.rates?.PKR;
  return typeof r === 'number' ? r : null;
}

export async function getGoldPkr(): Promise<GoldPkr | null> {
  // Speed fix (4 Nov 2026): the spot and the FX rate are independent, so
  // they are fetched concurrently instead of serially. Results are
  // identical in every case: no spot still returns null, a missing rate
  // still falls through to the CoinGecko PKR quote below.
  const [spot, rate] = await Promise.all([getGoldSpot(), getUsdPkrRate()]);
  if (!spot) return null;
  if (rate) {
    const perOz = spot.priceUsdPerOz * rate;
    return {
      perOz,
      perGram: perOz / TROY_OZ_GRAMS,
      perTola: (perOz / TROY_OZ_GRAMS) * TOLA_GRAMS,
      updatedAt: spot.updatedAt,
      source: spot.source,
    };
  }
  // FX down: degraded PKR quote straight from the fallback feed
  // (today's My City / city behaviour) rather than no figure at all.
  const cg = await jget('https://api.coingecko.com/api/v3/simple/price?ids=pax-gold&vs_currencies=pkr');
  const paxPkr = cg?.['pax-gold']?.pkr;
  if (typeof paxPkr !== 'number') return null;
  return {
    perOz: paxPkr,
    perGram: paxPkr / TROY_OZ_GRAMS,
    perTola: (paxPkr / TROY_OZ_GRAMS) * TOLA_GRAMS,
    updatedAt: new Date().toISOString(),
    source: 'coingecko-pax-gold',
  };
}
