import { MetadataRoute } from 'next'
import { SNAPSHOT } from '@/lib/snapshot'
import { CANONICAL_PAIRS } from '@/lib/compare'

// Static sitemap (static conversion): generated at build from the
// same enumeration as the pages + snapshot cities. A short snapshot
// fails the build in src/lib/snapshot.ts instead of shrinking this.
// Hygiene pass 22 Dec 2026 (Batch A11): every URL carries a real
// lastmod, the build date, because each build regenerates every
// page and its baked data snapshot; changefreq and priority are
// dropped (search engines ignore both). The URL set was 187
// published URLs (188 from 24 Dec 2026, /pakistan/calendar added), Faisalabad/Rawalpindi city families still
// excluded pending the owner's publish decision.
export const dynamic = 'force-static'

const BUILD_DATE = new Date()

const baseUrl = 'https://worldcityhub.com'

// Cities with full, real content today. Every other city route renders a
// "Coming Soon" placeholder and must NOT be in the sitemap until it has
// real data. Add a city here only when its pages render full content.
const LIVE_CITIES = [
  { country: 'pakistan', province: 'punjab', city: 'lahore' },
  { country: 'pakistan', province: 'sindh', city: 'karachi' },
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
    { url: baseUrl },
    { url: `${baseUrl}/countries` },
    { url: `${baseUrl}/rates` },
    { url: `${baseUrl}/news` },
    { url: `${baseUrl}/horoscope` },
    { url: `${baseUrl}/personalities` },
    // Hubs family fix (3 Nov 2026): the /places and /events indexes are
    // now real server-rendered hubs (static segments that beat the
    // [country] fallback), so both enter the sitemap.
    { url: `${baseUrl}/places` },
    { url: `${baseUrl}/events` },
    { url: `${baseUrl}/special-days` },
    { url: `${baseUrl}/compare` },
    { url: `${baseUrl}/improve` },
    { url: `${baseUrl}/about` },
    { url: `${baseUrl}/contact` },
    { url: `${baseUrl}/privacy` },
    { url: `${baseUrl}/sources` },
    { url: `${baseUrl}/conflicts` },
    { url: `${baseUrl}/my-location` },
    // Pin / Take This Clock (feat/pin-clock, 2026-11-04): the Free
    // Clock Widgets page is a full server-rendered page (builder,
    // designs, AEO questions + schema) — it passes the sitemap gate.
    // The /embed/clock widget route is deliberately NOT listed: it is
    // a noindex widget document, not a page.
    { url: `${baseUrl}/clock-widgets` },
    // Golden templates (marathon Q9/Q10): a route enters the sitemap
    // only when its page is fully server-rendered with real data.
    { url: `${baseUrl}/wonders` },
    { url: `${baseUrl}/wonders/taj-mahal` },
    { url: `${baseUrl}/wonders/great-wall-of-china` },
    { url: `${baseUrl}/wonders/petra` },
    { url: `${baseUrl}/wonders/christ-the-redeemer` },
    { url: `${baseUrl}/wonders/machu-picchu` },
    { url: `${baseUrl}/wonders/chichen-itza` },
    { url: `${baseUrl}/wonders/colosseum` },
    { url: `${baseUrl}/oceans` },
    // Golden continent template (4 Nov 2026): the /continents hub and the
    // Asia guide are real server-rendered pages (the hub lists all seven
    // continents, linking only the published ones), so both enter the
    // sitemap. Other continent guides join PUBLISHED_CONTINENTS in
    // src/lib/continents.ts as their records complete, and their URLs
    // are added here at the same time.
    { url: `${baseUrl}/continents` },
    { url: `${baseUrl}/continents/asia` },
    { url: `${baseUrl}/oceans/arabian-sea` },
    { url: `${baseUrl}/pakistan` },
    { url: `${baseUrl}/pakistan/punjab` },
    { url: `${baseUrl}/pakistan/sindh` },
    // Province pass (3 Nov 2026): the KPK province page renders the full
    // province template with real data (200 + self-canonical) but was
    // missing here, unlike Punjab/Sindh above.
    { url: `${baseUrl}/pakistan/khyber-pakhtunkhwa` },
    // P7: the bare ICT province page returns 200 with full content live
    // (its 8 Islamabad city URLs were already in the sitemap via the
    // Supabase merge) but was missing as a province entry, unlike
    // Punjab/Sindh above. Verified: 200, 1 self-canonical, title 58,
    // description 114.
    { url: `${baseUrl}/pakistan/islamabad-capital-territory` },
    // Research hubs (20 Dec 2026 research-add): five Pakistan pages
    // built from the 30 Nov 2026 priority sheet, live layer included.
    { url: `${baseUrl}/pakistan/prayer-times` },
    { url: `${baseUrl}/pakistan/gold-rate` },
    { url: `${baseUrl}/pakistan/silver-rate` },
    { url: `${baseUrl}/pakistan/usd-to-pkr` },
    { url: `${baseUrl}/pakistan/petrol-price` },
    // Crawler audit 24 Dec 2026: real indexable page (self-canonical,
    // full holidays/events content) missing from the sitemap.
    // /pakistan/rates deliberately NOT added: its title duplicates
    // /pakistan/petrol-price exactly, owner decision needed first.
    { url: `${baseUrl}/pakistan/calendar` },
  ]

  // Compare pairs (B6): generated from the ONE canonical pair registry in
  // src/lib/compare.ts, and from nowhere else. Exactly the registry pairs
  // appear (city, province, country, continent and ocean pairs); the
  // Rawalpindi stub pair is gone because Rawalpindi is not in the registry.
  const comparePages: MetadataRoute.Sitemap = CANONICAL_PAIRS.map((p) => ({
    url: `${baseUrl}/compare/${p.slug}`,
  }))

  const horoscopePages: MetadataRoute.Sitemap = HOROSCOPE_SIGNS.map((sign) => ({
    url: `${baseUrl}/horoscope/${sign}`,
  }))

  const cityPages: MetadataRoute.Sitemap = LIVE_CITIES.flatMap(({ country, province, city }) =>
    CITY_SUBPAGES.map((sub) => ({
      url: `${baseUrl}/${country}/${province}/${city}${sub}`,
    }))
  )

  const oceanPages: MetadataRoute.Sitemap = LIVE_OCEANS.map((slug) => ({
    url: `${baseUrl}/oceans/${slug}`,
  }))

  const placePages: MetadataRoute.Sitemap = LIVE_PLACES.map((slug) => ({
    url: `${baseUrl}/places/${slug}`,
  }))

  const profilePages: MetadataRoute.Sitemap = [
    ...PROFILE_SLUGS.map((slug) => ({
      url: `${baseUrl}/personalities/${slug}`,
    })),
    ...PLACE_SLUGS.map((slug) => ({
      url: `${baseUrl}/places/${slug}`,
    })),
  ]

  const pages: MetadataRoute.Sitemap = [...staticPages, ...comparePages, ...horoscopePages, ...cityPages, ...profilePages, ...placePages, ...oceanPages]
  const seen = new Set(pages.map((p) => p.url))

  // Snapshot cities merge: Islamabad/Multan/Peshawar families join
  // Lahore/Karachi from the 20 Dec 2026 export (187 URLs total).
  for (const city of SNAPSHOT.cities) {
    for (const sub of CITY_SUBPAGES) {
      const url = `${baseUrl}/${city.country_slug}/${city.province_slug}/${city.slug}${sub}`
      if (!seen.has(url)) {
        seen.add(url)
        pages.push({ url })
      }
    }
  }

  return pages.map((page) => ({ url: page.url, lastModified: BUILD_DATE }))
}
