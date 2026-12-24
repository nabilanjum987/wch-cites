'use client';

// ?continent= detail view, read in the browser (static conversion).
// The overview (with the full capitals table) is baked into the HTML;
// when a valid continent is in the query string this replaces it with
// the continent detail, exactly as the server version rendered.
import { useEffect, useState } from 'react';
import Link from 'next/link';

export interface ContinentMeta {
  name: string;
  emoji: string;
  color: string;
  desc: string;
  slug: string;
}

export interface CountryEntry {
  name: string;
  slug: string;
  flag: string;
  live: boolean;
}

export default function ContinentDetailClient({
  continents,
  countriesByContinent,
  children,
}: {
  continents: ContinentMeta[];
  countriesByContinent: Record<string, CountryEntry[]>;
  children: React.ReactNode;
}) {
  const [active, setActive] = useState<ContinentMeta | null>(null);

  useEffect(() => {
    const read = () => {
      const q = new URLSearchParams(window.location.search).get('continent');
      setActive(continents.find((c) => c.slug === q) ?? null);
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [continents]);

  if (!active) return <>{children}</>;

  const countries = countriesByContinent[active.slug] ?? [];
  return (
    <main className="min-h-screen bg-[#0a0e1a] text-white px-6 py-16">
      <div className="max-w-4xl mx-auto">
        <Link href="/countries" className="text-white/40 hover:text-white/70 text-sm mb-6 inline-block">
          ← All continents
        </Link>
        <div className="flex items-center gap-3 mb-3">
          <span className="text-4xl">{active.emoji}</span>
          <h1 className="text-4xl md:text-5xl font-bold">{active.name}</h1>
        </div>
        <p className="text-white/60 text-lg mb-10 max-w-xl">{active.desc}</p>

        {countries.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-12">
            {countries.map((c) => {
              const inner = (
                <>
                  <span className="text-2xl">{c.flag}</span>
                  <span className="font-semibold">{c.name}</span>
                  {c.live ? (
                    <span className="ml-auto rounded-full bg-emerald-400/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                      Full guide live
                    </span>
                  ) : (
                    <span className="ml-auto text-[11px] text-white/40">Guide in preparation</span>
                  )}
                </>
              );
              const cls = "no-underline flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4";
              return c.live ? (
                <Link key={c.slug} href={`/${c.slug}`} className={`${cls} hover:bg-white/10 transition-colors`}>
                  {inner}
                </Link>
              ) : (
                <div key={c.slug} className={cls}>{inner}</div>
              );
            })}
          </div>
        ) : null}

        <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-6">
          <p className="text-white/70">
            {countries.length > 0
              ? `More ${active.name} countries are being added regularly as we build out full city and country profiles. Every live guide follows the same verified template, real data only, with its sources named on the page.`
              : `No ${active.name} countries are live yet, we're adding countries and capitals one at a time. Check back soon.`}
          </p>
        </div>
      </div>
    </main>
  );
}
