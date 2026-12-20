import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import CountryPage from './CountryClient';
import CountryInventory from '@/components/shared/CountryInventory';
import ImproveCTA from '@/components/shared/ImproveCTA';
import PakistanHubLinks from '@/components/research/PakistanHubLinks';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbJsonLd, countryCrumbs, countryJsonLd, titleCaseSlug } from '@/lib/seo/breadcrumbs';
import { fetchWorldBankLatest, countrySlugToIso2, type WBValues } from '@/lib/apis/worldbank';
import { gnewsSearch, type NewsArticle } from '@/lib/apis/news';
import { CAPITALS } from '@/lib/capitals-table';
import { countryParams } from '@/lib/static-params';

// D2 (hubs family fix, 3 Nov 2026): the [country] fallback used to serve
// an indexable "We're building out the full country profile" shell for
// ANY single-segment slug, so non-country words that are not static
// routes (/events, /places, /economy, and any nonsense slug) returned
// 200 with a self-canonical and a mislabelled Country schema. The gate
// below uses the site's own real country registry: CAPITALS in
// src/lib/capitals-table.ts, the 198 sovereign-state country slugs the
// /countries hub table itself lists and links to (the same registry the
// country packages and the template COUNTRIES set are drawn from).
// A slug in the registry keeps its current treatment exactly (full
// template for the built countries, the honest shell for the rest);
// ANY other slug is a real 404. Static segments (/places, /events,
// /countries, ...) still take precedence over this dynamic route, and
// the [country]/[province]/[city] routes below this segment are
// untouched.
const REGISTERED_COUNTRY_SLUGS = new Set(CAPITALS.map((c) => c.countrySlug));

function assertRegisteredCountry(slug: string): void {
  if (!REGISTERED_COUNTRY_SLUGS.has(slug.toLowerCase())) notFound();
}

// Server wrapper: the interactive country page lives in CountryClient.tsx.
// Metadata must be exported from a server component, so it lives here —
// every country gets its own unique title, description and canonical.

interface PageProps {
  params: Promise<{ country: string }>;
}

const titleCase = (s: string) =>
  s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

// Meta titles are capped at 60 characters sitewide (rulebook G4). The
// full pattern "Name: Cities, Weather & Prayer | WorldCityHub" is 41
// characters of suffix, so a long country name (United Arab Emirates
// rendered 61, Bosnia and Herzegovina 63, Saint Vincent and the
// Grenadines 73) breaks the cap. Compose in tiers so the keyword
// pattern survives at every name length: keep the full branded form
// when it fits, then drop the brand suffix (the keywords stay whole),
// then shorten the keyword list before ever touching the name.
function countryTitle(country: string): string {
  const candidates = [
    `${country}: Cities, Weather & Prayer | WorldCityHub`,
    `${country}: Cities, Weather & Prayer`,
    `${country}: Cities & Weather | WorldCityHub`,
    `${country}: Cities & Weather`,
  ];
  return candidates.find((t) => t.length <= 60) ?? country;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const p = await params;
  // D2 gate (metadata half): a non-registry slug gets no country title,
  // description or canonical at all, so the 404 response never carries
  // a mislabelled country identity for a word that is not a country.
  if (!REGISTERED_COUNTRY_SLUGS.has(p.country.toLowerCase())) {
    return {
      title: 'Page Not Found | WorldCityHub',
      robots: { index: false, follow: false },
    };
  }
  const country = titleCase(p.country);
  const title = countryTitle(country);
  const description = `${country}: provinces and cities with live weather, prayer times, gold & currency rates, news, economy and culture: the ${country} guide.`;
  const canonical = `https://worldcityhub.com/${p.country}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, siteName: 'WorldCityHub', type: 'website' },
  };
}

export default async function Page({ params }: PageProps) {
  const p = await params;
  assertRegisteredCountry(p.country);
  // FIX-POP1: population comes from the World Bank (SP.POP.TOTL, latest
  // year) via the same worldbank.ts path as the economy data — never a
  // hard-coded figure. Null when the WB is unreachable; the client then
  // falls back to its dated static value.
  const iso2 = countrySlugToIso2(p.country);
  const countryName = titleCaseSlug(p.country);
  // Speed pass (2026-11-03): the World Bank figures and the GNews list
  // are independent of each other, so they are fetched in parallel
  // instead of two sequential round-trips. (The news gating is
  // unchanged: only the three template countries fetch, to stay inside
  // the free plan's daily quota.)
  const [wb, news] = await Promise.all([
    fetchWorldBankLatest([iso2]),
    ['pakistan', 'india', 'united-states'].includes(p.country)
      ? gnewsSearch(countryName, 'en', 6, 'all', countryName, 3600)
      : Promise.resolve([] as NewsArticle[]),
  ]);
  const wbPopulation = wb[iso2]?.population ?? null;
  // Economy figures come from the SAME World Bank result (one consistent
  // source for the whole page): the client renders these with their data
  // years and hides any figure the Bank did not return, instead of the
  // old undated static table (Pakistan inflation 28.2%, a 2023 figure
  // that read as current).
  const wbAll = wb[iso2] ?? {};
  const wbEconomy: WBValues = {};
  for (const key of ['gdpUsd', 'gdpGrowth', 'inflation', 'unemployment'] as const) {
    if (wbAll[key]) wbEconomy[key] = wbAll[key];
  }
  // News: the same GNews plumbing that powers the homepage and city
  // pages (gnewsSearch), fetched in the parallel batch above; an empty
  // result renders an honest empty state in the client, never sample
  // headlines.
  // P6: country pages had no JSON-LD at all — BreadcrumbList + Country.
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(countryCrumbs(countryName, p.country))} />
      <JsonLd data={countryJsonLd(countryName, p.country)} />
      <CountryPage wbPopulation={wbPopulation} wbEconomy={wbEconomy} news={news} />
      {/* Speed pass (2026-11-03): the coverage inventory is a
          below-the-fold Supabase read; it streams in behind Suspense
          (null fallback, the root layout's ticker pattern) instead of
          holding the whole page's first byte. */}
      <Suspense fallback={null}>
        <CountryInventory countrySlug={p.country} />
      </Suspense>
      {p.country === 'pakistan' && <PakistanHubLinks />}
      <ImproveCTA country={p.country} label={titleCase(p.country)} />
    </>
  );
}

export function generateStaticParams() {
  return countryParams();
}
