import type { Metadata } from 'next';
import PrayerTimesPage, { type InitialPrayerTimes, type InitialZakatRates } from './PrayerTimesClient';
import { getCityBySlug } from '../../../../../types/city';
import CityPageImage from '@/components/city/CityPageImage';
import { getGoldPkr, getUsdPkrRate, TROY_OZ_GRAMS } from '@/lib/gold';
import { calculatePrayerTimes } from '@/lib/prayer-calc';
import { dateInTimezone } from '@/lib/apis/prayer';

import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbJsonLd, cityJsonLd, citySubpageCrumbs, titleCaseSlug } from '@/lib/seo/breadcrumbs';
import { getPrayerSeo, CITY_COORDS } from '@/lib/data/prayer-keywords';
import { buildPrayerAeo, formatPrayerTime } from '@/lib/data/prayer-faqs';
import { faqPageSchema } from '@/components/aeo/AnswerLayer';
import { cityParams } from '@/lib/static-params';
import Link from 'next/link';
import { HUB_CITIES } from '@/lib/data/pakistan-hubs';

export function generateStaticParams() {
  return cityParams();
}

// Server wrapper: the interactive Spiritual & Wellness Hub lives in
// PrayerTimesClient.tsx (a client component). Metadata must be exported
// from a server component, so it lives here, every city gets its own
// unique title, description and self-referencing canonical.

interface PageProps {
  params: Promise<{ country: string; province: string; city: string }>;
}

const titleCase = (s: string) =>
  s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const p = await params;
  const city = titleCase(p.city);
  // final30 prayer cluster: Lahore/Karachi/Islamabad get their keyword
  // title + description from prayer-keywords.ts; every other city keeps
  // the pre-existing generic title/description below.
  const seo = getPrayerSeo(p.city);
  // Batch A (22 Dec 2026): the generic meta promised mosque, church,
  // temple, gurdwara and synagogue times the page does not deliver.
  // It now promises only the Muslim timetable the page actually shows,
  // in the same form as the keyword cities.
  const title = seo?.title ?? `Prayer Times in ${city} Today | WorldCityHub`;
  const description = seo?.description ?? `Prayer times in ${city} today: Fajr, Dhuhr, Asr, Maghrib and Isha times, Sehri and Jummah timings, Qibla direction and the monthly calendar.`;
  const canonical = `https://worldcityhub.com/${p.country}/${p.province}/${p.city}/prayer-times`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, siteName: 'WorldCityHub', type: 'website' },
  };
}

// P13(f): server-rendered initial timetable, computed with the SAME
// local solar calculation (src/lib/prayer-calc.ts, Karachi method,
// Hanafi) and the same rounding the client and the site ticker use.
// This page previously baked Aladhan API times here while the client
// computed its own, which is how Zuhr read 12:00 PM in the table
// below and 12:01 PM in the ticker on the same page (visual check,
// 20 Dec 2026). One computed source, no mismatch. The date is the
// city's date, read in the city's timezone.
function initialTimesFor(lat: number, lng: number, tz: string): InitialPrayerTimes {
  const t = calculatePrayerTimes(dateInTimezone(tz), lat, lng, 1, 1);
  return { Fajr: t.Fajr, Sunrise: t.Sunrise, Dhuhr: t.Dhuhr, Asr: t.Asr, Maghrib: t.Maghrib, Isha: t.Isha };
}

// P13(a): server-rendered Shafi'i Asr for the method section, so both
// fiqh values are real in raw HTML (Hanafi comes from initialTimesFor).
function initialShafiiAsrFor(lat: number, lng: number, tz: string): string {
  return calculatePrayerTimes(dateInTimezone(tz), lat, lng, 1, 0).Asr;
}

// P13(b): server-rendered live bullion per gram, from the F4 canonical
// gold helper, gold-api XAU spot via getGoldPkr() (PAXG fallback
// inside); silver is the gold-api XAG spot converted at the open
// USD→PKR rate. Any failure returns null and the Zakat card hides its
// figures; the stale hard-coded rate is gone for good.
async function fetchInitialZakat(): Promise<InitialZakatRates | null> {
  try {
    const [gold, silverRes, fx] = await Promise.all([
      getGoldPkr(),
      fetch('https://api.gold-api.com/price/XAG', { next: { revalidate: 3600 } }),
      getUsdPkrRate(),
    ]);
    if (!gold || !fx || !silverRes.ok) return null;
    const silverJson = await silverRes.json();
    const silverPerOzUsd = silverJson?.price;
    if (typeof silverPerOzUsd !== 'number') return null;
    return {
      goldPerGram: gold.perGram,
      silverPerGram: (silverPerOzUsd / TROY_OZ_GRAMS) * fx,
      goldSource: gold.source,
    };
  } catch {
    return null;
  }
}

export default async function Page({ params }: PageProps) {
  const p = await params;
  // P6: subpage JSON-LD names from the route slugs, the same derivation
  // this template's own metadata title already uses.
  const cityName = titleCaseSlug(p.city);
  const provinceName = titleCaseSlug(p.province);
  const countryName = titleCaseSlug(p.country);
  const city = getCityBySlug(p.city);
  // Batch A (22 Dec 2026): CITY_COORDS carries every built city and
  // there is NO Lahore fallback. The old `?? 31.5204 / 74.3587` default
  // silently showed Lahore's times on the Faisalabad/Rawalpindi pages.
  // A built city without coordinates now fails the build loud, so the
  // mistake is caught before deploy instead of published.
  const coords =
    CITY_COORDS[p.city] ??
    (city ? { lat: city.lat, lng: city.lng, timezone: city.timezone } : undefined);
  if (!coords) {
    throw new Error(
      `Missing prayer coordinates for built city "${p.city}": add it to CITY_COORDS in src/lib/data/prayer-keywords.ts. Refusing to show another city's prayer times.`,
    );
  }
  const { lat, lng, timezone: tz } = coords;
  const initialTimes = initialTimesFor(lat, lng, tz);
  const initialShafiiAsr = initialShafiiAsrFor(lat, lng, tz);
  const initialZakat = await fetchInitialZakat();
  // S2: FAQPage from the SAME array the client renders visibly
  // (prayer-faqs.ts), composed from this page's own computed times
  // for THIS city, so the schema never carries the client's loading
  // placeholder; cities with no AEO layer get no FAQPage.
  const prayerFaqs = buildPrayerAeo(p.city, cityName, initialTimes);
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(citySubpageCrumbs(countryName, p.country, provinceName, p.province, cityName, p.city, 'Prayer Times', 'prayer-times'))} />
      <JsonLd data={cityJsonLd(cityName, p.city, provinceName, p.province, countryName, p.country)} />
      {prayerFaqs.length > 0 && <JsonLd data={faqPageSchema(prayerFaqs)} />}
      {/* Hero framing (visual check, 20 Dec 2026): the full-width
          banner strip cropped domes and minarets at the top. The
          photo now sits in a contained 16/9 frame so the subject
          stays whole, with nothing overlaid on it. Lahore uses its
          whole-mosque hero photo; the courtyard shot showed mostly
          empty courtyard with the minaret cut off. CityPageImage is
          shared with other city pages, so the framing is applied
          here, on the prayer page only. */}
      <div className="bg-[#0a0f1e] px-4 pt-6 sm:px-6 lg:px-8 [&_figure]:mx-auto [&_figure]:max-w-5xl [&_figure]:rounded-2xl [&_img]:aspect-[16/9] [&_img]:h-auto [&_img]:object-center">
        <CityPageImage citySlug={p.city} variant={p.city === 'lahore' ? 'hero' : 'prayer'} />
      </div>
      <PrayerTimesPage initialTimes={initialTimes} initialZakat={initialZakat} initialShafiiAsr={initialShafiiAsr} />
      {/* Research-add 20 Dec 2026: server-rendered keyword answer for
          this city's prayer cluster (fajr time, namaz timing, maghrib
          time and the rest), composed from the same initial times the
          client and FAQ schema use, plus links to the Pakistan prayer
          hub and the other city pages. */}
      {(
        <section className="bg-[#0a0e1a] px-4 py-12 text-white sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-2xl font-bold">Namaz timing in {cityName} today</h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-gray-300">
              Prayer time in {cityName} today: Fajr at {formatPrayerTime(initialTimes.Fajr)},
              sunrise at {formatPrayerTime(initialTimes.Sunrise)}, Zuhr at{' '}
              {formatPrayerTime(initialTimes.Dhuhr)}, Asr at {formatPrayerTime(initialTimes.Asr)},
              Maghrib at {formatPrayerTime(initialTimes.Maghrib)} and Isha at{' '}
              {formatPrayerTime(initialTimes.Isha)}. Namaz time in {cityName} follows the Karachi
              method with Hanafi Asr, and the timetable above recomputes live in your browser for
              the current date.
            </p>
            <p className="mt-6 text-xs text-gray-400 sm:hidden">Swipe sideways to see the full timetable.</p>
            <div className="mt-2 overflow-x-auto rounded-2xl border border-white/10 sm:mt-6">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="bg-white/5 text-gray-300">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Prayer</th>
                    <th className="px-4 py-3 font-semibold">{cityName} prayer time today</th>
                  </tr>
                </thead>
                <tbody>
                  {(
                    [
                      [`Fajr time ${cityName}`, initialTimes.Fajr],
                      ['Sunrise (Fajr ends)', initialTimes.Sunrise],
                      [`Zuhr time ${cityName}`, initialTimes.Dhuhr],
                      [`Asr time ${cityName}`, initialTimes.Asr],
                      [`Maghrib time ${cityName}`, initialTimes.Maghrib],
                      [`Isha time ${cityName}`, initialTimes.Isha],
                    ] as [string, string][]
                  ).map(([label, t]) => (
                    <tr key={label} className="border-t border-white/5 text-gray-200">
                      <td className="px-4 py-3">{label}</td>
                      <td className="px-4 py-3 font-semibold text-white">{formatPrayerTime(t)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 max-w-3xl leading-relaxed text-gray-300">
              See every city side by side on the{' '}
              <Link href="/pakistan/prayer-times" className="text-cyan-300 underline">
                prayer times in Pakistan today
              </Link>{' '}
              hub, or open another city:{' '}
              {HUB_CITIES.filter((c) => c.prayerPath && c.slug !== p.city)
                .slice(0, 6)
                .map((c, i, arr) => (
                  <span key={c.slug}>
                    <Link href={c.prayerPath as string} className="text-cyan-300 underline">
                      prayer times in {c.name}
                    </Link>
                    {i < arr.length - 1 ? ', ' : '.'}
                  </span>
                ))}
            </p>
          </div>
        </section>
      )}
    </>
  );
}

