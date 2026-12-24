// ─────────────────────────────────────────────────────────────────────────────
// Prayer-times keyword SEO (final30 prayer cluster).
//
// The prayer-times page is ONE template for every city, so keyword headings
// and titles live here, keyed by city slug, instead of being hard-coded
// into the template. Only the slugs listed here get keyword treatment:
//
//   * lahore  , PR1 worked example (exact title/H1/H2/H3 from the brief).
//   * karachi , PR2 (A2), following the Lahore model.
//   * multan / peshawar, 3 Nov 2026, following the Lahore model
//     (no faith-share claim, no places-of-worship H2s: see below).
//   * islamabad, full keyword model since 20 Dec 2026 (research-add;
//     Sayyed's locked scope superseded the earlier flank-only rule).
//
// Every other city keeps the template's pre-existing generic title and
// headings, so this file cannot regress an untouched page.
//
// COORDS: getCityBySlug() only knows Lahore. CITY_COORDS below is the
// single coordinate source for EVERY built city (Batch A, 22 Dec 2026):
// the template must never fall back to Lahore's coordinates for another
// city (that showed Lahore's times on the Faisalabad page). A built
// city missing here fails loud at build time in prayer-times/page.tsx
// and shows an honest "not available yet" state in the client, never
// another city's times. Timezone is Asia/Karachi (Pakistan, no DST).
// ─────────────────────────────────────────────────────────────────────────────

export interface PrayerSeo {
  /** <title>, always ≤60 chars. */
  title: string;
  /** Meta description, always ≤155 chars. */
  description: string;
  /** Page H1. Blueprint form ("Prayer Times in {City} Today") for the
   *  keyword cities since 3 Nov 2026; Islamabad joined 20 Dec 2026. */
  h1: string;
}

const SEO: Record<string, PrayerSeo> = {
  lahore: {
    title: 'Prayer Times in Lahore Today | WorldCityHub',
    description:
      'Prayer times in Lahore today: live Fajr, Dhuhr, Asr, Maghrib and Isha times, Sehri and Jummah timings, Qibla direction and the full-year calendar.',
    // 3 Nov 2026: H1 takes the blueprint form (title case, with Today),
    // matching the title; it was the lowercase keyword form before.
    h1: 'Prayer Times in Lahore Today',
  },
  // PR2 (A2): Karachi follows the Lahore model.
  karachi: {
    title: 'Prayer Times in Karachi Today | WorldCityHub',
    description:
      'Prayer times in Karachi today: live Fajr, Dhuhr, Asr, Maghrib and Isha times, Sehri and Jummah timings, plus Qibla direction and mosques.',
    // 3 Nov 2026: blueprint H1 form, as Lahore above.
    h1: 'Prayer Times in Karachi Today',
  },
  // 3 Nov 2026: Multan and Peshawar join the keyword layer on the
  // Lahore/Karachi model (title, blueprint H1, keyword H2s and the
  // Fajr/Sehri/Maghrib/Asr/Jummah AEO H3s in prayer-faqs.ts, composed
  // from each city's own Aladhan times; CITY_COORDS below already
  // carried their own coordinates). The sourced record (PR #146)
  // makes NO faith-share claim for these two cities and the codebase
  // holds no sourced church/temple/gurdwara listings for them, so no
  // places-of-worship H2s are added and these descriptions promise
  // only what the page delivers: the Muslim timetable, Sehri and
  // Jummah timings, Qibla direction and the calendar.
  multan: {
    title: 'Prayer Times in Multan Today | WorldCityHub',
    description:
      'Prayer times in Multan today: live Fajr, Dhuhr, Asr, Maghrib and Isha times, Sehri and Jummah timings, Qibla direction and the full-year calendar.',
    h1: 'Prayer Times in Multan Today',
  },
  peshawar: {
    title: 'Prayer Times in Peshawar Today | WorldCityHub',
    description:
      'Prayer times in Peshawar today: live Fajr, Dhuhr, Asr, Maghrib and Isha times, Sehri and Jummah timings, Qibla direction and the calendar.',
    h1: 'Prayer Times in Peshawar Today',
  },
  // 20 Dec 2026 research-add: Islamabad joins the full keyword model
  // (30 WIN keywords on the 30 Nov 2026 priority sheet; Sayyed's
  // locked scope that day superseded the earlier flank-only rule).
  islamabad: {
    title: 'Prayer Times in Islamabad Today | WorldCityHub',
    description:
      'Prayer times in Islamabad today: live Fajr, Zuhr, Asr, Maghrib and Isha namaz timings, Sehri and Jummah timings, Qibla direction and calendar.',
    h1: 'Prayer Times in Islamabad Today',
  },
};

/** Keyword SEO for a prayer-times page, or null for a generic city page. */
export function getPrayerSeo(citySlug: string): PrayerSeo | null {
  return SEO[citySlug] ?? null;
}

export interface CityCoords {
  lat: number;
  lng: number;
  timezone: string;
}

/**
 * Coordinates for every built city (static-params.ts BUILT_CITIES:
 * lahore, karachi, islamabad, faisalabad, rawalpindi, multan,
 * peshawar). Adding a built city without an entry here must fail the
 * build (see prayer-times/page.tsx), never borrow another city's
 * coordinates.
 */
export const CITY_COORDS: Record<string, CityCoords> = {
  lahore: { lat: 31.5204, lng: 74.3587, timezone: 'Asia/Karachi' },
  // From src/lib/data/prayer-tables/karachi.ts and islamabad.ts.
  karachi: { lat: 24.8608, lng: 67.0104, timezone: 'Asia/Karachi' },
  islamabad: { lat: 33.72148, lng: 73.04329, timezone: 'Asia/Karachi' },
  // Batch A (22 Dec 2026): Faisalabad/Rawalpindi were missing, so
  // their prayer pages showed Lahore's times. Values are the city
  // main page's CITY_DB coordinates ([city]/page.tsx), so the prayer
  // page and the city page compute from the same point.
  faisalabad: { lat: 31.4504, lng: 73.1350, timezone: 'Asia/Karachi' },
  rawalpindi: { lat: 33.5651, lng: 73.0169, timezone: 'Asia/Karachi' },
  // B10: Multan/Peshawar coordinates are the site's canonical CITY_DB
  // values (city main page), matching the prayer-tables rows for
  // Peshawar exactly and Multan within 1 km.
  multan: { lat: 30.1978, lng: 71.4711, timezone: 'Asia/Karachi' },
  peshawar: { lat: 34.008, lng: 71.57849, timezone: 'Asia/Karachi' },
};

// ── PR3 (B7): live comparison-table coordinates ──────────────────────────
// The "Compare", "Nearby Cities" and "Around the World" tables used to
// carry hard-coded times (summer values that went stale). Batch A
// (22 Dec 2026): they now compute synchronously in the template with
// the local prayer-calc formula (Karachi method, Hanafi Asr) from
// these coordinates, in each city's own timezone, so the tables carry
// real values in the server-rendered HTML instead of dashes waiting
// on a fetch. Pakistan entries match CITY_COORDS above exactly, so a
// city's row here agrees with its own prayer page. Other coordinates
// are from the repo's own prayer-tables files where available
// (gujranwala, dubai, istanbul, london, new-york, cairo via
// prayer-tables-batch2), from src/lib/getCityData.ts (mecca), or
// standard geographic coordinates (medina, jakarta).
export const LIVE_CITY_COORDS: Record<string, CityCoords> = {
  lahore: { lat: 31.5204, lng: 74.3587, timezone: 'Asia/Karachi' },
  karachi: { lat: 24.8608, lng: 67.0104, timezone: 'Asia/Karachi' },
  islamabad: { lat: 33.72148, lng: 73.04329, timezone: 'Asia/Karachi' },
  gujranwala: { lat: 32.15567, lng: 74.18705, timezone: 'Asia/Karachi' },
  faisalabad: { lat: 31.4504, lng: 73.1350, timezone: 'Asia/Karachi' },
  rawalpindi: { lat: 33.5651, lng: 73.0169, timezone: 'Asia/Karachi' },
  multan: { lat: 30.1978, lng: 71.4711, timezone: 'Asia/Karachi' },
  peshawar: { lat: 34.008, lng: 71.57849, timezone: 'Asia/Karachi' },
  dubai: { lat: 25.269722222222, lng: 55.309444444444, timezone: 'Asia/Dubai' },
  mecca: { lat: 21.3891, lng: 39.8579, timezone: 'Asia/Riyadh' },
  medina: { lat: 24.5247, lng: 39.5692, timezone: 'Asia/Riyadh' },
  istanbul: { lat: 41.01, lng: 28.960277777778, timezone: 'Europe/Istanbul' },
  jakarta: { lat: -6.2088, lng: 106.8456, timezone: 'Asia/Jakarta' },
  cairo: { lat: 30.044444444444, lng: 31.235833333333, timezone: 'Africa/Cairo' },
  london: { lat: 51.507222222222, lng: -0.1275, timezone: 'Europe/London' },
  'new-york': { lat: 40.712777777778, lng: -74.006111111111, timezone: 'America/New_York' },
};
