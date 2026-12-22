import { MetadataRoute } from 'next'
import { SNAPSHOT } from '@/lib/snapshot'
import { CANONICAL_PAIRS } from '@/lib/compare'

// Static sitemap (static conversion): generated at build from the
// same enumeration as the pages + snapshot cities. A short snapshot
// fails the build in src/lib/snapshot.ts instead of shrinking this.
export const dynamic = 'force-static'

const baseUrl = 'https://worldcityhub.com'

// Cities with full, real content today. Every other city route renders a
// "Coming Soon" placeholder and must NOT be in the sitemap until it has
// real data. Add a city here only when its pages render full content.
const LIVE_CITIES = [
  { country: 'pakistan', province: 'punjab', city: 'lahore' },
  { country: 'pakistan', province: 'sindh', city: 'karachi' },
  // Final30 C2: Multan + Peshawar (8 URLs each via CITY_SUBPAGES below:
  // the city page + weather, prayer-times, rates, news, sports, economy,
  // events = 16 URLs total). URL/slug correspondence verified against
  // B10's branch (final30-b10-multan-peshawar, PR #140): migration 0020
  // inserts ('multan', 'punjab', 'pakistan') and ('peshawar',
  // 'khyber-pakhtunkhwa', 'pakistan'), and the dynamic city route carries
  // exactly those 7 subpage segments. MERGE GATE: this PR merges ONLY
  // after B10 (#140) merges AND migration 0020 is applied AND all 16
  // URLs re-verify live at HTTP 200 with real data and no noindex —
  // the pre-B10 live baseline (text fetch, 2026-10-28) shows content on
  // all 16 but cannot prove status/canonical/noindex, and shows three
  // quality flags the re-verify must look at (identical weather figures
  // on both cities' /weather pages; Lahore mosque content on both
  // /prayer-times pages; national-only dates on both /events pages).
  // The Supabase merge below dedupes, so once B10's rows exist these
  // static entries coincide with the DB-merged ones — no duplicates.
  // NOT included: /oceans/black-sea + /oceans/bay-of-bengal (separate
  // later step after PRs #137/#138 merge + render live 200), and nothing
  // for /compare/faisalabad-vs-multan (B10 fixed it with no new URL).
  { country: 'pakistan', province: 'punjab', city: 'multan' },
  { country: 'pakistan', province: 'khyber-pakhtunkhwa', city: 'peshawar' },
] as const

const CITY_SUBPAGES = [
  '',
  '/weather',
  '/prayer-times',
  '/rates',
  '/news',
  '/sports',
  '/economy',
  '/events',
] as const

const HOROSCOPE_SIGNS = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
] as const

// D18 (28 Oct final sitting): place pages published in this PR only.
// A place slug enters here ONLY once its page passes the QA gate
// (200 + real content + self-canonical + meta limits). The two
// pre-existing place pages (badshahi-mosque, lahore-fort) are NOT added
// here — they predate this item and belong to the item-11 sitemap pass.
const LIVE_PLACES = [
  'shalimar-gardens',
  'data-darbar',
  'walled-city',
  'lahore-museum',
] as const

// Final30 C1: ocean detail pages. Every slug below was verified live on
// 2026-10-28 before listing (HTTP 200 + real content + self-canonical +
// no noindex; per-URL results in the PR evidence pack). The 16th ocean
// detail page, arabian-sea, is already listed in staticPages above and is
// deliberately NOT repeated here, so no URL appears twice.
// 2026-10-29 (auditor): black-sea + bay-of-bengal added after the same
// live verification (HTTP 200 + real content + facts Q&A rendering +
// self-canonical + no noindex) once their records and facts sections
// landed via PRs #138/#147.
const LIVE_OCEANS = [
  'arctic-ocean',
  'atlantic-ocean',
  'baltic-sea',
  'bay-of-bengal',
  'bering-sea',
  'black-sea',
  'caribbean-sea',
  'coral-sea',
  'indian-ocean',
  'mediterranean-sea',
  'north-sea',
  'pacific-ocean',
  'persian-gulf',
  'red-sea',
  'south-china-sea',
  'southern-ocean',
  'tasman-sea',
] as const

// Live personalities + places pages (final28 B11). Every slug below was
// verified live before listing (200 + real content + self-canonical).
// The /personalities index IS now listed (staticPages below): the B1
// hub replaced the old "Check back soon" [country]-fallback shell with
// a real server-rendered index of every profile here. The /places index
// was a fallback shell at that time; the hubs family fix (3 Nov 2026)
// built its real hub too, and it IS now listed in staticPages above.
// Duplicate-person consolidation (owner decision, 28 Oct 2026, final):
// `abdus-salam` and `muhammad-ali-jinnah` are NOT listed — they 301 to
// `dr-abdus-salam` and `quaid-e-azam-jinnah` (see src/proxy.ts), which
// ARE listed. A redirected URL must never appear in the sitemap.
const PROFILE_SLUGS = [
  'abdul-qadeer-khan', 'abdul-sattar-edhi',
  'allama-iqbal', 'ameer-haider-khan-hoti', 'amrita-pritam',
  'ashfaq-ahmed', 'azam-khan-hoti', 'bahawal-khan-i', 'bano-qudsia',
  'benazir-bhutto', 'dr-abdus-salam', 'faiz-ahmed-faiz', 'fatima-jinnah',
  'feroz-khan-noon', 'habib-jalib', 'haider-zaman-khan', 'imran-khan',
  'james-abbott', 'khurshid-ahmed-shah', 'malala-yousafzai',
  'mehdi-hasan', 'mir-muhammad-masum', 'mohammad-hafeez',
  'mushaf-ali-mir', 'nasir-hussain-shah',
  'noor-jehan', 'nusrat-fateh-ali-khan', 'pervez-musharraf',
  'quaid-e-azam-jinnah', 'sadequain', 'sadiq-muhammad-khan-iv',
  'sadiq-muhammad-khan-v', 'sardar-mehtab-abbasi',
  'wasim-akram', 'younis-khan',
] as const

const PLACE_SLUGS = [
  'badshahi-mosque',
  'lahore-fort',
] as const

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/countries`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/rates`, changeFrequency: 'hourly', priority: 0.7 },
    { url: `${baseUrl}/news`, changeFrequency: 'hourly', priority: 0.6 },
    { url: `${baseUrl}/horoscope`, changeFrequency: 'daily', priority: 0.7 },
    { url: `${baseUrl}/personalities`, changeFrequency: 'weekly', priority: 0.7 },
    // Hubs family fix (3 Nov 2026): the /places and /events indexes are
    // now real server-rendered hubs (static segments that beat the
    // [country] fallback), so both enter the sitemap.
    { url: `${baseUrl}/places`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/events`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${baseUrl}/special-days`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${baseUrl}/compare`, changeFrequency: 'daily', priority: 0.7 },
    { url: `${baseUrl}/improve`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${baseUrl}/about`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${baseUrl}/contact`, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${baseUrl}/privacy`, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${baseUrl}/sources`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${baseUrl}/conflicts`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${baseUrl}/my-location`, changeFrequency: 'weekly', priority: 0.5 },
    // Pin / Take This Clock (feat/pin-clock, 2026-11-04): the Free
    // Clock Widgets page is a full server-rendered page (builder,
    // designs, AEO questions + schema) — it passes the sitemap gate.
    // The /embed/clock widget route is deliberately NOT listed: it is
    // a noindex widget document, not a page.
    { url: `${baseUrl}/clock-widgets`, changeFrequency: 'weekly', priority: 0.6 },
    // Golden templates (marathon Q9/Q10): a route enters the sitemap
    // only when its page is fully server-rendered with real data.
    { url: `${baseUrl}/wonders`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/wonders/taj-mahal`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/wonders/great-wall-of-china`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/wonders/petra`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/wonders/christ-the-redeemer`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/wonders/machu-picchu`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/wonders/chichen-itza`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/wonders/colosseum`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/oceans`, changeFrequency: 'weekly', priority: 0.7 },
    // Golden continent template (4 Nov 2026): the /continents hub and the
    // Asia guide are real server-rendered pages (the hub lists all seven
    // continents, linking only the published ones), so both enter the
    // sitemap. Other continent guides join PUBLISHED_CONTINENTS in
    // src/lib/continents.ts as their records complete, and their URLs
    // are added here at the same time.
    { url: `${baseUrl}/continents`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/continents/asia`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/oceans/arabian-sea`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/pakistan`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/pakistan/punjab`, changeFrequency: 'daily', priority: 0.7 },
    { url: `${baseUrl}/pakistan/sindh`, changeFrequency: 'daily', priority: 0.7 },
    // Province pass (3 Nov 2026): the KPK province page renders the full
    // province template with real data (200 + self-canonical) but was
    // missing here, unlike Punjab/Sindh above.
    { url: `${baseUrl}/pakistan/khyber-pakhtunkhwa`, changeFrequency: 'daily', priority: 0.7 },
    // P7: the bare ICT province page returns 200 with full content live
    // (its 8 Islamabad city URLs were already in the sitemap via the
    // Supabase merge) but was missing as a province entry, unlike
    // Punjab/Sindh above. Verified: 200, 1 self-canonical, title 58,
    // description 114.
    { url: `${baseUrl}/pakistan/islamabad-capital-territory`, changeFrequency: 'daily', priority: 0.7 },
    // Research hubs (20 Dec 2026 research-add): five Pakistan pages
    // built from the 30 Nov 2026 priority sheet, live layer included.
    { url: `${baseUrl}/pakistan/prayer-times`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/pakistan/gold-rate`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/pakistan/silver-rate`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/pakistan/usd-to-pkr`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/pakistan/petrol-price`, changeFrequency: 'daily', priority: 0.8 },
  ]

  // Compare pairs (B6): generated from the ONE canonical pair registry in
  // src/lib/compare.ts, and from nowhere else. Exactly the registry pairs
  // appear (city, province, country, continent and ocean pairs); the
  // Rawalpindi stub pair is gone because Rawalpindi is not in the registry.
  const comparePages: MetadataRoute.Sitemap = CANONICAL_PAIRS.map((p) => ({
    url: `${baseUrl}/compare/${p.slug}`,
    changeFrequency: 'daily' as const,
    priority: p.kind === 'city' ? 0.6 : 0.5,
  }))

  const horoscopePages: MetadataRoute.Sitemap = HOROSCOPE_SIGNS.map((sign) => ({
    url: `${baseUrl}/horoscope/${sign}`,
    changeFrequency: 'daily' as const,
    priority: 0.6,
  }))

  const cityPages: MetadataRoute.Sitemap = LIVE_CITIES.flatMap(({ country, province, city }) =>
    CITY_SUBPAGES.map((sub) => ({
      url: `${baseUrl}/${country}/${province}/${city}${sub}`,
      changeFrequency: (sub === '/rates' || sub === '/weather' ? 'hourly' : 'daily') as 'hourly' | 'daily',
      priority: sub === '' ? 0.9 : 0.7,
    }))
  )

  const oceanPages: MetadataRoute.Sitemap = LIVE_OCEANS.map((slug) => ({
    url: `${baseUrl}/oceans/${slug}`,
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }))

  const placePages: MetadataRoute.Sitemap = LIVE_PLACES.map((slug) => ({
    url: `${baseUrl}/places/${slug}`,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  const profilePages: MetadataRoute.Sitemap = [
    ...PROFILE_SLUGS.map((slug) => ({
      url: `${baseUrl}/personalities/${slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
    ...PLACE_SLUGS.map((slug) => ({
      url: `${baseUrl}/places/${slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
  ]

  const pages: MetadataRoute.Sitemap = [...staticPages, ...comparePages, ...horoscopePages, ...cityPages, ...profilePages, ...placePages, ...oceanPages]
  const seen = new Set(pages.map((p) => p.url))

  // Snapshot cities merge: Islamabad/Multan/Peshawar families join
  // Lahore/Karachi from the 20 Dec 2026 export (182 URLs total).
  for (const city of SNAPSHOT.cities) {
    for (const sub of CITY_SUBPAGES) {
      const url = `${baseUrl}/${city.country_slug}/${city.province_slug}/${city.slug}${sub}`
      if (!seen.has(url)) {
        seen.add(url)
        pages.push({ url, changeFrequency: 'daily', priority: sub === '' ? 0.8 : 0.6 })
      }
    }
  }

  return pages
}
