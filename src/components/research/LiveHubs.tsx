'use client';

// Live layer for the Pakistan research hubs (20 Dec 2026). Every
// widget receives a baked snapshot from the server render, shows it
// immediately, then refreshes in the visitor's browser from the same
// keyless public feeds the rest of the site uses: prayer times by
// local solar formula (src/lib/prayer-calc.ts, Karachi method,
// Hanafi Asr), gold and silver spot from gold-api.com, USD/PKR from
// the ExchangeRate-API open endpoint. No figure is ever invented: a
// failed refresh leaves the baked snapshot on screen, labelled.

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { calculatePrayerTimes } from '@/lib/prayer-calc';
import { formatPrayerTime } from '@/lib/data/prayer-faqs';
import { HUB_CITIES, USD_AMOUNTS, fmtPkr } from '@/lib/data/pakistan-hubs';

const TROY_OZ_GRAMS = 31.1035;
const TOLA_GRAMS = 11.6638;

async function jget(url: string): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

async function liveFx(): Promise<number | null> {
  const d = await jget('https://open.er-api.com/v6/latest/USD');
  const rates = d?.rates as Record<string, unknown> | undefined;
  return typeof rates?.PKR === 'number' ? rates.PKR : null;
}

// Mobile scroll hint for wide tables (20 Dec visual check: columns
// were cut at the edge with no sign the table scrolls sideways).
export function ScrollHint({ label = 'Scroll sideways to see the full table' }: { label?: string }) {
  return <p className="mb-2 text-xs text-gray-500 sm:hidden">{label}</p>;
}

// ── Prayer hub: today's times for every hub city ────────────────────

export interface PrayerRow {
  slug: string;
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

function prayerRowsFor(date: Date): PrayerRow[] {
  return HUB_CITIES.map((c) => {
    const t = calculatePrayerTimes(date, c.lat, c.lng, 1, 1, 5);
    return {
      slug: c.slug,
      Fajr: t.Fajr,
      Sunrise: t.Sunrise,
      Dhuhr: t.Dhuhr,
      Asr: t.Asr,
      Maghrib: t.Maghrib,
      Isha: t.Isha,
    };
  });
}

export function PrayerHubTable({ initial }: { initial: PrayerRow[] }) {
  const [rows, setRows] = useState<PrayerRow[]>(initial);
  const [todayLabel, setTodayLabel] = useState<string>('');

  useEffect(() => {
    // Recompute for the visitor's current date in Asia/Karachi, so
    // the table is never the build day's times.
    const nowPk = new Date(
      new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' }),
    );
    setRows(prayerRowsFor(nowPk));
    setTodayLabel(
      nowPk.toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    );
  }, []);

  const bySlug = new Map(rows.map((r) => [r.slug, r]));
  return (
    <div>
      {todayLabel && (
        <p className="mb-3 text-sm text-gray-400">
          Today in Pakistan: <span className="font-semibold text-gray-200">{todayLabel}</span> ·
          Karachi method, Hanafi Asr, computed live in your browser.
        </p>
      )}
      <ScrollHint label="Scroll sideways for all prayer times" />
      <div className="overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-white/5 text-gray-300">
            <tr>
              {['City', 'Fajr', 'Sunrise', 'Zuhr (Dhuhr)', 'Asr', 'Maghrib', 'Isha'].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {HUB_CITIES.map((c) => {
              const r = bySlug.get(c.slug);
              if (!r) return null;
              return (
                <tr key={c.slug} className="border-t border-white/5 text-gray-200">
                  <td className="px-4 py-3 font-semibold text-white">
                    {c.prayerPath ? (
                      <Link href={c.prayerPath} className="text-cyan-300 underline">
                        {c.name}
                      </Link>
                    ) : (
                      c.name
                    )}
                  </td>
                  {[r.Fajr, r.Sunrise, r.Dhuhr, r.Asr, r.Maghrib, r.Isha].map((t, i) => (
                    <td key={i} className="px-4 py-3">{formatPrayerTime(t)}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Gold / silver live figures ──────────────────────────────────────

export interface MetalInitial {
  perGram: number | null;
  perTola: number | null;
  fx: number | null;
  asOf: string | null;
}

function useMetal(metal: 'XAU' | 'XAG', initial: MetalInitial) {
  const [state, setState] = useState<MetalInitial>(initial);
  const [live, setLive] = useState(false);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [spot, fx] = await Promise.all([
        jget(`https://api.gold-api.com/price/${metal}`),
        liveFx(),
      ]);
      if (cancelled) return;
      const price = typeof spot?.price === 'number' ? spot.price : null;
      if (price && fx) {
        const perGram = (price / TROY_OZ_GRAMS) * fx;
        setState({
          perGram,
          perTola: perGram * TOLA_GRAMS,
          fx,
          asOf: typeof spot?.updatedAt === 'string' ? spot.updatedAt : new Date().toISOString(),
        });
        setLive(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [metal]);
  return { ...state, live };
}

function asOfLabel(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Karachi',
  });
}

export function SilverLive({ initial }: { initial: MetalInitial }) {
  const s = useMetal('XAG', initial);
  if (s.perGram === null || s.perTola === null) {
    return (
      <p className="max-w-3xl leading-relaxed text-gray-300">
        The live silver figure is unavailable right now because the gold-api XAG feed could not be
        read. This page shows no estimate in its place; please refresh shortly.
      </p>
    );
  }
  const weights: [string, number][] = [
    ['1 gram silver', s.perGram],
    ['10 gram silver', s.perGram * 10],
    ['1 tola silver', s.perTola],
    ['10 tola silver', s.perTola * 10],
    ['52.5 tola silver (zakat nisab weight)', s.perTola * 52.5],
    ['1 kg silver', s.perGram * 1000],
    ['925 sterling silver, per gram (derived at 92.5% fineness)', s.perGram * 0.925],
  ];
  return (
    <div>
      <p className="text-lg font-semibold text-gray-100">
        International spot silver converted to PKR (not the sarafa rate): PKR {fmtPkr(s.perTola)} per tola · PKR{' '}
        {fmtPkr(s.perGram, 2)} per gram
      </p>
      <p className="mt-1 text-sm text-gray-400">
        Source: gold-api XAG spot{asOfLabel(s.asOf) ? `, as of ${asOfLabel(s.asOf)} PKT` : ''} ·
        converted at { s.fx ? `PKR ${fmtPkr(s.fx, 2)} per US dollar` : 'the day\u2019s dollar rate'} (ExchangeRate-API open
        endpoint). {s.live ? 'Refreshed live in your browser.' : 'Showing the latest snapshot; live refresh runs in your browser.'}
      </p>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full min-w-[320px] text-left text-sm">
          <thead className="bg-white/5 text-gray-300">
            <tr>
              <th className="px-4 py-3 font-semibold">Weight</th>
              <th className="px-4 py-3 font-semibold">Silver price in Pakistan today (PKR)</th>
            </tr>
          </thead>
          <tbody>
            {weights.map(([label, value]) => (
              <tr key={label} className="border-t border-white/5 text-gray-200">
                <td className="px-4 py-3">{label}</td>
                <td className="px-4 py-3 font-semibold text-white">PKR {fmtPkr(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function GoldLive({ initial }: { initial: MetalInitial }) {
  const g = useMetal('XAU', initial);
  if (g.perGram === null || g.perTola === null) {
    return (
      <p className="max-w-3xl leading-relaxed text-gray-300">
        The live gold figure is unavailable right now because the gold-api XAU feed could not be
        read. This page shows no estimate in its place; please refresh shortly.
      </p>
    );
  }
  const karats: [string, number][] = [
    ['24 karat gold', 24],
    ['22 karat gold', 22],
    ['21 karat gold', 21],
    ['20 karat gold', 20],
    ['18 karat gold', 18],
  ];
  const weights: [string, number][] = [
    ['1 gram gold (24K)', g.perGram],
    ['2 gram gold (24K)', g.perGram * 2],
    ['2.5 gram gold (24K)', g.perGram * 2.5],
    ['3 gram gold (24K)', g.perGram * 3],
    ['5 gram gold (24K)', g.perGram * 5],
    ['1 masha gold (24K, 0.972 gram)', g.perGram * 0.972],
    ['1 tola gold (24K)', g.perTola],
    ['5 tola gold (24K)', g.perTola * 5],
    ['10 tola gold (24K)', g.perTola * 10],
  ];
  return (
    <div>
      <p className="text-lg font-semibold text-gray-100">
        International spot gold converted to PKR (not the sarafa rate): PKR {fmtPkr(g.perTola)} per tola (24K) · PKR{' '}
        {fmtPkr(g.perGram)} per gram (24K)
      </p>
      <p className="mt-1 text-sm text-gray-400">
        Source: gold-api XAU spot{asOfLabel(g.asOf) ? `, as of ${asOfLabel(g.asOf)} PKT` : ''} ·
        converted at { g.fx ? `PKR ${fmtPkr(g.fx, 2)} per US dollar` : 'the day\u2019s dollar rate'} (ExchangeRate-API open
        endpoint). {g.live ? 'Refreshed live in your browser.' : 'Showing the latest snapshot; live refresh runs in your browser.'}
      </p>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[320px] text-left text-sm">
            <thead className="bg-white/5 text-gray-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Gold by karat</th>
                <th className="px-4 py-3 font-semibold">Per gram (PKR)</th>
                <th className="px-4 py-3 font-semibold">Per tola (PKR)</th>
              </tr>
            </thead>
            <tbody>
              {karats.map(([label, k]) => (
                <tr key={label} className="border-t border-white/5 text-gray-200">
                  <td className="px-4 py-3">{label}</td>
                  <td className="px-4 py-3 font-semibold text-white">PKR {fmtPkr((g.perGram as number) * (k / 24))}</td>
                  <td className="px-4 py-3 font-semibold text-white">PKR {fmtPkr((g.perTola as number) * (k / 24))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[320px] text-left text-sm">
            <thead className="bg-white/5 text-gray-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Gold by weight</th>
                <th className="px-4 py-3 font-semibold">Price in Pakistan today (PKR)</th>
              </tr>
            </thead>
            <tbody>
              {weights.map(([label, value]) => (
                <tr key={label} className="border-t border-white/5 text-gray-200">
                  <td className="px-4 py-3">{label}</td>
                  <td className="px-4 py-3 font-semibold text-white">PKR {fmtPkr(value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── USD to PKR converter ────────────────────────────────────────────

export function UsdConverter({ initialFx }: { initialFx: number | null }) {
  const [fx, setFx] = useState<number | null>(initialFx);
  const [live, setLive] = useState(false);
  const [amount, setAmount] = useState('100');
  const [direction, setDirection] = useState<'usd-pkr' | 'pkr-usd'>('usd-pkr');

  useEffect(() => {
    let cancelled = false;
    liveFx().then((r) => {
      if (!cancelled && r) {
        setFx(r);
        setLive(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const parsed = useMemo(() => {
    const n = Number(amount.replace(/,/g, ''));
    return Number.isFinite(n) && n >= 0 ? n : null;
  }, [amount]);

  if (fx === null) {
    return (
      <p className="max-w-3xl leading-relaxed text-gray-300">
        The live dollar rate is unavailable right now because the ExchangeRate-API open endpoint
        could not be read. This page shows no estimate in its place; please refresh shortly.
      </p>
    );
  }

  const result =
    parsed === null ? null : direction === 'usd-pkr' ? parsed * fx : parsed / fx;

  return (
    <div>
      <p className="text-lg font-semibold text-gray-100">
        1 US dollar = PKR {fmtPkr(fx, 2)} today
      </p>
      <p className="mt-1 text-sm text-gray-400">
        Source: ExchangeRate-API open endpoint (daily reference rate).{' '}
        {live ? 'Refreshed live in your browser.' : 'Showing the latest snapshot; live refresh runs in your browser.'}{' '}
        Banks and exchange bureaus may quote slightly different buying and selling rates.
      </p>

      <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
        <div className="flex flex-wrap items-end gap-3">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">
              {direction === 'usd-pkr' ? 'Amount in US dollars' : 'Amount in Pakistani rupees'}
            </span>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              inputMode="decimal"
              aria-label="Amount to convert"
              className="mt-1 block w-48 rounded-xl border border-white/15 bg-[#0a0e1a] px-4 py-3 text-lg font-semibold text-white outline-none focus:border-amber-400"
            />
          </label>
          <button
            type="button"
            onClick={() => setDirection(direction === 'usd-pkr' ? 'pkr-usd' : 'usd-pkr')}
            className="rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-gray-200 hover:border-amber-400 hover:text-white"
          >
            {direction === 'usd-pkr' ? 'USD to PKR' : 'PKR to USD'} · switch
          </button>
          <p className="pb-1 text-xl font-bold text-white" aria-live="polite">
            {result === null
              ? 'Enter an amount'
              : direction === 'usd-pkr'
                ? `= PKR ${fmtPkr(result)}`
                : `= $ ${fmtPkr(result, 2)}`}
          </p>
        </div>
      </div>

      <h3 className="mt-8 text-lg font-bold text-white">USD to PKR conversion table</h3>
      <div className="mt-3 overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full min-w-[320px] text-left text-sm">
          <thead className="bg-white/5 text-gray-300">
            <tr>
              <th className="px-4 py-3 font-semibold">US dollars</th>
              <th className="px-4 py-3 font-semibold">Pakistani rupees today</th>
            </tr>
          </thead>
          <tbody>
            {USD_AMOUNTS.map((a) => (
              <tr key={a} className="border-t border-white/5 text-gray-200">
                <td className="px-4 py-3">
                  {a.toLocaleString('en-US')} USD to PKR
                  {a === 1000000 ? ' (1 million dollars in Pakistani rupees)' : ''}
                </td>
                <td className="px-4 py-3 font-semibold text-white">PKR {fmtPkr(a * fx)}</td>
              </tr>
            ))}
            <tr className="border-t border-white/5 text-gray-200">
              <td className="px-4 py-3">1 billion dollars in Pakistani rupees</td>
              <td className="px-4 py-3 font-semibold text-white">PKR {fmtPkr(1_000_000_000 * fx)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Petrol cost calculator (baked notified price) ───────────────────

export function PetrolCalculator({ perLitre }: { perLitre: number }) {
  const [litres, setLitres] = useState('10');
  const n = Number(litres.replace(/,/g, ''));
  const valid = Number.isFinite(n) && n >= 0;
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <label className="block">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">
          Litres of petrol
        </span>
        <input
          value={litres}
          onChange={(e) => setLitres(e.target.value)}
          inputMode="decimal"
          aria-label="Litres of petrol"
          className="mt-1 block w-40 rounded-xl border border-white/15 bg-[#0a0e1a] px-4 py-3 text-lg font-semibold text-white outline-none focus:border-amber-400"
        />
      </label>
      <p className="mt-3 text-xl font-bold text-white" aria-live="polite">
        {valid
          ? `${n.toLocaleString('en-US')} litres cost PKR ${fmtPkr(n * perLitre)} at Rs ${perLitre} per litre`
          : 'Enter the number of litres'}
      </p>
      <p className="mt-1 text-sm text-gray-400">
        At the notified price above. Pump prices can differ slightly with local freight and
        rounding.
      </p>
    </div>
  );
}
