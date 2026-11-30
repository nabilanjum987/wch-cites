'use client';

// My City panel view (WP2 Slice 4 / Q4, frozen spec §4).
// Panel = trailer, city page = film: glanceable figures only, no ads,
// every figure clicks through to its city subpage. Initial data is
// fetched SERVER-side for the default city (Lahore) and arrives as
// props. Stage 2 (2026-11-03): the figures render only after the
// visitor opts in via My Location (see the gate below); before that
// the panel is an invitation. If the visitor opted
// in to location earlier (hero), the panel quietly switches to his
// nearest PUBLISHED city and refetches that city's figures client-side
// from the same keyless APIs; a small note says the city was chosen
// from his location. Clock + prayer countdown tick every second.

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { CloudSun, Moon, Sunrise, Sunset, Coins, Newspaper, ArrowRight, MapPin } from 'lucide-react';
import type { MyCityData } from '@/lib/home-mycity';
import { hijriFromGregorian } from '@/lib/apis/islamic';
import { getGoldPkr } from '@/lib/gold';
import { useVisitorCity, nearestPublished } from './useVisitorCity';
import PinnedClocksStrip from '@/components/clocks/PinnedClocksStrip';

interface Meta {
  name: string; province: string; provinceSlug: string; lat: number; lng: number; tz: string;
  population: number | null; famousFor: string | null; capitalFact: string | null;
}

// Large flag backdrops vendored per country code (panel-size artwork
// for the My City flag backdrop). A code without an entry falls back
// to the w160 chip file of the same code — small, but only ever shown
// faintly under the panel's scrim.
const FLAG_BG_LARGE: Record<string, string> = {
  pk: '/images/flags/pk-large.png',
};

const WMO: Record<number, string> = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 71: 'Light snow', 73: 'Snow',
  75: 'Heavy snow', 80: 'Rain showers', 81: 'Rain showers', 82: 'Violent showers',
  95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Thunderstorm',
};

async function jget(url: string): Promise<any | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

const fmt12 = (raw: string | undefined): string | null => {
  if (!raw) return null;
  const [hh, mi] = raw.split(' ')[0].split(':').map(Number);
  if (!Number.isFinite(hh)) return null;
  const h12 = ((hh + 11) % 12) + 1;
  return `${h12}:${String(mi).padStart(2, '0')} ${hh >= 12 ? 'PM' : 'AM'}`;
};

async function fetchCityClient(slug: string, meta: Meta, moonPhase: string): Promise<MyCityData> {
  const path = `/pakistan/${meta.provinceSlug}/${slug}`;
  const now = new Date();
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const key = process.env.NEXT_PUBLIC_GNEWS_KEY ?? '';
  const [w, al, gold, silver, news] = await Promise.all([
    jget(`https://api.open-meteo.com/v1/forecast?latitude=${meta.lat}&longitude=${meta.lng}&current=temperature_2m,apparent_temperature,weather_code`),
    jget(`https://api.aladhan.com/v1/timings/${dd}-${mm}-${now.getUTCFullYear()}?latitude=${meta.lat}&longitude=${meta.lng}&method=1`),
    getGoldPkr().catch(() => null),
    jget('https://api.gold-api.com/price/XAG'),
    key ? jget(`https://gnews.io/api/v4/search?q=${encodeURIComponent(meta.name)}&lang=en&max=2&sortby=publishedAt&apikey=${key}`) : Promise.resolve(null),
  ]);
  const temp = w?.current?.temperature_2m;
  const timings = al?.data?.timings;
  let nextPrayer: MyCityData['nextPrayer'] = null;
  if (timings) {
    const nowLocal = new Date(new Date().toLocaleString('en-US', { timeZone: meta.tz }));
    for (const name of ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']) {
      const raw: string | undefined = timings[name];
      if (!raw) continue;
      const [hh, mi] = raw.split(' ')[0].split(':').map(Number);
      const at = new Date(nowLocal);
      at.setHours(hh, mi, 0, 0);
      if (at.getTime() > nowLocal.getTime()) {
        nextPrayer = { name, time: fmt12(raw) ?? raw, atMs: Date.now() + (at.getTime() - nowLocal.getTime()) };
        break;
      }
    }
  }
  let dayLength: string | null = null;
  if (timings?.Sunrise && timings?.Sunset) {
    const [sh, sm] = timings.Sunrise.split(' ')[0].split(':').map(Number);
    const [eh, em] = timings.Sunset.split(' ')[0].split(':').map(Number);
    const mins = eh * 60 + em - (sh * 60 + sm);
    if (mins > 0) dayLength = `${Math.floor(mins / 60)}h ${mins % 60}m of daylight`;
  }
  const facts: string[] = [];
  if (meta.population) facts.push(`${meta.name} is home to about ${(meta.population / 1e6).toFixed(1)} million people.`);
  if (meta.famousFor) facts.push(`${meta.name} is famous for ${meta.famousFor.toLowerCase()}.`);
  if (meta.capitalFact) facts.push(meta.capitalFact + '.');
  if (typeof w?.elevation === 'number') facts.push(`${meta.name} sits ${Math.round(w.elevation)} metres above sea level, at ${meta.lat.toFixed(2)}°N, ${meta.lng.toFixed(2)}°E.`);
  if (dayLength) facts.push(`Today ${meta.name} gets ${dayLength}.`);
  return {
    slug, name: meta.name, province: meta.province, country: 'Pakistan', countryCode: 'pk', path,
    color: '#01411C', tz: meta.tz,
    weather: typeof temp === 'number' ? { temp: Math.round(temp), feels: Math.round(w.current.apparent_temperature ?? temp), condition: WMO[w.current.weather_code] ?? '' } : null,
    nextPrayer,
    goldTola: gold ? Math.round(gold.perTola) : null,
    silverOz: typeof silver?.price === 'number' ? Math.round(silver.price * 100) / 100 : null,
    sunrise: fmt12(timings?.Sunrise), sunset: fmt12(timings?.Sunset), dayLength,
    // Hijri date: the site's one calendar (Intl islamic, composed in
    // hijriFromGregorian), NOT Aladhan's own conversion, which can
    // sit a day apart from the rest of the site.
    hijri: hijriFromGregorian(new Intl.DateTimeFormat('en-CA', { timeZone: meta.tz }).format(now)) || null,
    moonPhase,
    facts,
    headlines: Array.isArray(news?.articles) ? news.articles.map((a: any) => a.title).filter(Boolean).slice(0, 2) : [],
    // Homepage-imagery pass (2026-10-28): the client-side city
    // switch previously dropped the photo entirely (image: null).
    // Same per-city vendored photos as the server path in
    // src/lib/home-mycity.ts, keyed by the same slug, so the photo
    // always matches the panel city after a location switch.
    image: CLIENT_CITY_IMAGES[slug] ?? null,
  };
}

const CLIENT_CITY_IMAGES: Record<string, { url: string; credit: string; alt: string }> = {
  lahore: {
    url: '/images/home28/mycity-lahore.webp',
    credit: 'Badshahi Mosque, Lahore · photo by Muhammad Umair Mirza · CC BY-SA 4.0 · Wikimedia Commons',
    alt: 'The Badshahi Mosque in Lahore at golden hour',
  },
  karachi: {
    url: '/images/home28/mycity-karachi.webp',
    credit: 'Mazar-e-Quaid, Karachi · photo by Anwar Ahmed · CC BY-SA 3.0 · Wikimedia Commons',
    alt: 'The Mazar-e-Quaid mausoleum in Karachi',
  },
  islamabad: {
    url: '/images/home28/mycity-islamabad.webp',
    credit: 'The Faisal Mosque in Islamabad · photo by Marsmux · CC BY-SA 4.0 · Wikimedia Commons',
    alt: 'The Faisal Mosque in Islamabad',
  },
};

export default function MyCityPanel({ initial, metas }: { initial: MyCityData; metas: Record<string, Meta> }) {
  const [data, setData] = useState<MyCityData>(initial);
  const [substituted, setSubstituted] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [factIdx, setFactIdx] = useState(0);
  const { visitor, locating, unavailable, request } = useVisitorCity();
  // Stage 2 gate (owner rule, 2026-11-03): NO city data before the
  // visitor clicks My Location. The panel therefore opens in an
  // invitation state and reveals the city figures only once the
  // opt-in exists on this device (the shared visitor-city state).
  // The server HTML carries the invitation, never a default city's
  // figures. Everything below the gate is the panel as it was.
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    if (visitor) setRevealed(true);
  }, [visitor]);

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (data.facts.length < 2) return;
    const t = setInterval(() => setFactIdx((i) => (i + 1) % data.facts.length), 8000);
    return () => clearInterval(t);
  }, [data.facts.length]);

  useEffect(() => {
    if (!visitor || visitor.lat == null || visitor.lng == null) return;
    const list = Object.entries(metas).map(([slug, m]) => ({ slug, lat: m.lat, lng: m.lng }));
    const near = nearestPublished(visitor.lat, visitor.lng, list);
    if (near && near !== data.slug) {
      fetchCityClient(near, metas[near], data.moonPhase).then((d) => {
        setData(d);
        setSubstituted(true);
        setFactIdx(0);
      }).catch(() => { /* keep the default city silently */ });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visitor]);

  const localTime = useMemo(
    () => new Date(nowMs).toLocaleTimeString('en-US', { timeZone: data.tz, hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }),
    [nowMs, data.tz],
  );
  const gregorian = useMemo(
    () => new Date(nowMs).toLocaleDateString('en-US', { timeZone: data.tz, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }),
    [nowMs, data.tz],
  );
  const countdown = useMemo(() => {
    if (!data.nextPrayer) return null;
    const diff = Math.max(0, data.nextPrayer.atMs - nowMs);
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return h > 0 ? `${h}h ${m}m ${s}s` : `${m}m ${s}s`;
  }, [data.nextPrayer, nowMs]);

  const openSearch = () => {
    const input = document.querySelector<HTMLInputElement>('input[aria-label="Search cities and countries"]');
    if (input) {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => input.focus(), 450);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const card = 'rounded-xl t-card border t-border px-4 py-3 block t-border-hover-25 transition-colors no-underline';

  // Owner izafa (2026-10-23): the panel city's COUNTRY flag as a soft
  // backdrop. The country comes from the city data (data.countryCode)
  // — never a hard-coded country — and the artwork path is generic:
  // country code -> /images/flags/<code>.png, preferring the large
  // vendored variant registered in FLAG_BG_LARGE where one exists.
  // When the panel switches cities, the flag follows the new city.
  const flagCode = (data.countryCode || '').toLowerCase();
  const flagBgSrc = flagCode ? (FLAG_BG_LARGE[flagCode] ?? `/images/flags/${flagCode}.png`) : null;

  if (!revealed) {
    return (
      <section className="py-14 px-4 lg:py-6 t-bg-2" aria-label="My City">
        <div className="max-w-6xl mx-auto">
          <div className="relative rounded-3xl overflow-hidden border t-border t-card p-6 md:p-8 lg:p-5">
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] t-emerald mb-1">My City</div>
            <h2 className="text-3xl md:text-4xl lg:text-2xl font-bold t-text">Your city, on this page</h2>
            <p className="sub-desc mt-2 max-w-xl">
              Tap My Location and this panel fills with your nearest published city: its weather,
              its next prayer, its gold rate and its headlines. Your location stays on your
              device and is never saved anywhere.
            </p>
            <button onClick={request} disabled={locating}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-500/90 hover:bg-emerald-400 px-6 py-3 text-sm font-semibold t-onbrand transition-colors mt-5 disabled:opacity-60">
              <MapPin className="w-4 h-4" /> {locating ? 'Finding your city…' : 'Use My Location'}
            </button>
            {unavailable && (
              <p className="sub-desc mt-3">
                Location was not available on this device. You can still open any city from
                the search at the top of the page.
              </p>
            )}
            {/* Pinned clocks live on the device, not behind the
                location gate: they show in both panel states and are
                empty (render nothing) until the visitor pins one. */}
            <PinnedClocksStrip variant="panel" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-14 px-4 lg:py-6 t-bg-2" aria-label="My City">
      <div className="max-w-6xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden border t-border" style={{ background: `linear-gradient(135deg, ${data.color}33, var(--bg) 55%)` }}>
          {/* Flag backdrop layer (owner izafa): the real flag at 45%
              opacity, object-cover, aria-hidden (decorative). */}
          {flagBgSrc && (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={flagBgSrc} src={flagBgSrc} alt="" aria-hidden="true" loading="lazy" decoding="async"
              className="absolute inset-0 h-full w-full object-cover opacity-45" />
          )}
          {/* Scrim: the panel's own gradient, deepened (colour stop
              0x40, base at 88% from 55%) so the flag stays a soft wash
              and every figure, label and card keeps exactly its
              previous contrast. Tokenised on var(--bg): in the dark
              theme --bg IS rgb(10,15,30), so the dark rendering is
              the izafa's exactly; in the light theme the scrim washes
              to the light base and the token text stays readable. */}
          <div aria-hidden="true" className="absolute inset-0"
            style={{ background: `linear-gradient(135deg, ${data.color}40, var(--bg) 55%)`, opacity: 0.88 }} />
          <div className="relative">
          {data.image && (
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={data.image.url} alt={data.image.alt} className="w-full h-52 md:h-64 lg:h-36 object-cover" loading="lazy" />
              {/* G3: credits sit BELOW the photo as a caption, never on it. */}
              <figcaption className="t-text-50 text-[11px] leading-snug mt-1.5">
                {data.image.credit}
              </figcaption>
            </figure>
          )}
          <div className="p-6 md:p-8 lg:p-5">
            {/* Header */}
            <div className="flex flex-wrap items-end justify-between gap-3 mb-6 lg:flex-col lg:items-start lg:gap-1">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] t-emerald mb-1">
                  My City{substituted ? ' · chosen from your location' : ''}
                </div>
                <h2 className="text-3xl md:text-4xl lg:text-2xl font-bold t-text">
                  {data.name} <span className="t-text-50 text-xl font-medium">· {data.country}</span>
                </h2>
                <p className="sub-desc mt-1">{gregorian}{data.hijri ? ` · ${data.hijri}` : ''}</p>
                {/* Polish Card 2: the Full City Page CTA also sits at the
                    TOP of the rail (lg only — mobile keeps its single
                    bottom CTA and single flow), so the full page is one
                    click from the panel's always-reachable top. The
                    bottom CTA below stays as it was. */}
                <Link href={data.path}
                  className="hidden lg:inline-flex items-center gap-2 rounded-full bg-emerald-500/90 hover:bg-emerald-400 px-6 py-3 text-sm font-semibold t-onbrand transition-colors no-underline mt-3">
                  Full {data.name} Page <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="text-right lg:text-left">
                <div className="t-text font-mono text-2xl md:text-3xl lg:text-xl font-semibold">{localTime}</div>
                <div className="sub-desc">local time in {data.name}</div>
              </div>
            </div>

            {/* Block 1 — Right now */}
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3 mb-3">
              {data.weather && (
                <Link href={`${data.path}/weather`} className={card}>
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide t-g400 mb-1"><CloudSun className="w-4 h-4" /> Weather now</div>
                  <div className="t-text font-bold text-xl">{data.weather.temp}°C · {data.weather.condition}</div>
                  <div className="sub-desc">Feels like {data.weather.feels}°C</div>
                </Link>
              )}
              {data.nextPrayer && (
                <Link href={`${data.path}/prayer-times`} className={card}>
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide t-g400 mb-1"><Moon className="w-4 h-4" /> Next prayer</div>
                  <div className="t-text font-bold text-xl">{data.nextPrayer.name} · {data.nextPrayer.time}</div>
                  <div className="t-emerald text-sm font-medium">{countdown ? `in ${countdown}` : ''}</div>
                </Link>
              )}
              {data.goldTola != null && (
                <Link href={`${data.path}/rates`} className={card}>
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide t-g400 mb-1"><Coins className="w-4 h-4" /> Gold in {data.name}</div>
                  <div className="t-text font-bold text-xl">Rs {data.goldTola.toLocaleString('en-US')} <span className="text-sm font-medium t-text-60">/ tola</span></div>
                  <div className="sub-desc">{data.silverOz != null ? `Silver $${data.silverOz.toFixed(2)} / oz` : ''}</div>
                </Link>
              )}
            </div>

            {/* Block 2 — Today */}
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3 mb-3">
              {(data.sunrise || data.sunset) && (
                <Link href={`${data.path}/weather`} className={card}>
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide t-g400 mb-1"><Sunrise className="w-4 h-4" /> Sun today</div>
                  <div className="t-text font-semibold text-sm flex items-center gap-2 flex-wrap">
                    <span>↑ {data.sunrise}</span><span className="t-text-30">·</span>
                    <span className="flex items-center gap-1"><Sunset className="w-3.5 h-3.5" /> {data.sunset}</span>
                  </div>
                  <div className="sub-desc">{data.dayLength}</div>
                </Link>
              )}
              <div className={`${card} cursor-default`}>
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide t-g400 mb-1"><Moon className="w-4 h-4" /> Moon tonight</div>
                <div className="t-text font-semibold text-sm">{data.moonPhase}</div>
                <div className="sub-desc">phase of the moon, worldwide</div>
              </div>
              {data.facts.length > 0 && (
                <div className={`${card} cursor-default`}>
                  <div className="text-[11px] uppercase tracking-wide t-g400 mb-1">Did you know</div>
                  <div className="t-text font-medium text-sm leading-snug">{data.facts[factIdx % data.facts.length]}</div>
                </div>
              )}
            </div>

            {/* Block 3 — City voice */}
            {data.headlines.length > 0 && (
              <Link href={`${data.path}/news`} className={`${card} mb-6`}>
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide t-g400 mb-2"><Newspaper className="w-4 h-4" /> {data.name} is talking about</div>
                <ul className="space-y-1.5">
                  {data.headlines.map((h, i) => (
                    <li key={i} className="t-text-90 text-sm font-medium leading-snug">• {h}</li>
                  ))}
                </ul>
              </Link>
            )}

            {/* Pinned clocks (device-local; renders nothing when the
                visitor has pinned none) */}
            <PinnedClocksStrip variant="panel" />

            {/* Footer */}
            <div className="flex flex-wrap items-center gap-4">
              <Link href={data.path}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500/90 hover:bg-emerald-400 px-6 py-3 text-sm font-semibold t-onbrand transition-colors no-underline">
                Full {data.name} Page <ArrowRight className="w-4 h-4" />
              </Link>
              <button onClick={openSearch} className="inline-flex items-center gap-1.5 text-sm t-link font-medium">
                <MapPin className="w-4 h-4" /> Change city
              </button>
            </div>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}
