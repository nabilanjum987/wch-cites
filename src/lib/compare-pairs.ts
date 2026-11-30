// lib/compare-pairs.ts
// The canonical compare-pair registry (B6), split out of lib/compare.ts
// into a dependency-free module: src/proxy.ts must read the registry to
// issue the reversed-pair 301, and the proxy cannot load lib/compare.ts
// itself (that module pulls the city database and the live API
// clients). lib/compare.ts re-exports everything defined here, so
// existing imports from '@/lib/compare' keep working and this file
// stays the ONE registry that decides which compare URLs exist.

// ── Canonical pair registry (B6) ───────────────────────────────────────────
// ONE registry decides which compare URLs exist. The sitemap generates
// its compare URLs from this list only, a reversed URL 301-redirects
// to the registry form, and any pair not listed here (in either order)
// 404s. Contents: the published city pairs, the three province pairs, the
// country pairs, the continent pairs and the ocean pairs. The old
// rawalpindi-vs-islamabad sitemap pair is gone with the Rawalpindi stub
// (B1); lahore-vs-multan takes the sixth city slot so the registry stays
// at the published count. A pair enters the registry only when BOTH sides
// carry sourced figures for the shared rows of its kind: countries on the
// World Bank indicator set, continents on World Bank country data grouped
// by the site's published continent mapping, oceans on the sourced fact
// set each ocean page already prints.
export interface CanonicalPair {
  slug: string;
  kind: 'city' | 'province' | 'country' | 'continent' | 'ocean';
  a: string;
  b: string;
}

const pair = (kind: CanonicalPair['kind'], a: string, b: string): CanonicalPair => ({
  slug: `${a}-vs-${b}`,
  kind,
  a,
  b,
});

export const CANONICAL_PAIRS: CanonicalPair[] = [
  pair('city', 'lahore', 'karachi'),
  pair('city', 'lahore', 'islamabad'),
  pair('city', 'karachi', 'islamabad'),
  pair('city', 'faisalabad', 'lahore'),
  pair('city', 'faisalabad', 'multan'),
  pair('city', 'lahore', 'multan'),
  pair('province', 'punjab', 'sindh'),
  pair('province', 'punjab', 'khyber-pakhtunkhwa'),
  pair('province', 'sindh', 'balochistan'),
  pair('country', 'pakistan', 'india'),
  pair('country', 'pakistan', 'saudi-arabia'),
  pair('country', 'pakistan', 'united-arab-emirates'),
  pair('country', 'india', 'saudi-arabia'),
  pair('country', 'india', 'united-arab-emirates'),
  pair('country', 'saudi-arabia', 'united-arab-emirates'),
  pair('continent', 'asia', 'africa'),
  pair('continent', 'asia', 'europe'),
  pair('continent', 'asia', 'north-america'),
  pair('continent', 'asia', 'oceania'),
  pair('continent', 'africa', 'europe'),
  pair('continent', 'europe', 'north-america'),
  pair('continent', 'north-america', 'south-america'),
  pair('ocean', 'pacific-ocean', 'atlantic-ocean'),
  pair('ocean', 'pacific-ocean', 'indian-ocean'),
  pair('ocean', 'pacific-ocean', 'arctic-ocean'),
  pair('ocean', 'pacific-ocean', 'southern-ocean'),
  pair('ocean', 'pacific-ocean', 'arabian-sea'),
  pair('ocean', 'atlantic-ocean', 'indian-ocean'),
  pair('ocean', 'atlantic-ocean', 'arctic-ocean'),
  pair('ocean', 'atlantic-ocean', 'southern-ocean'),
  pair('ocean', 'atlantic-ocean', 'arabian-sea'),
  pair('ocean', 'indian-ocean', 'arctic-ocean'),
  pair('ocean', 'indian-ocean', 'southern-ocean'),
  pair('ocean', 'indian-ocean', 'arabian-sea'),
  pair('ocean', 'arctic-ocean', 'southern-ocean'),
  pair('ocean', 'arctic-ocean', 'arabian-sea'),
  pair('ocean', 'southern-ocean', 'arabian-sea'),
];

export const CANONICAL_CITY_PAIRS = CANONICAL_PAIRS.filter((p) => p.kind === 'city');
export const CANONICAL_PROVINCE_PAIRS = CANONICAL_PAIRS.filter((p) => p.kind === 'province');
export const CANONICAL_COUNTRY_PAIRS = CANONICAL_PAIRS.filter((p) => p.kind === 'country');
export const CANONICAL_CONTINENT_PAIRS = CANONICAL_PAIRS.filter((p) => p.kind === 'continent');
export const CANONICAL_OCEAN_PAIRS = CANONICAL_PAIRS.filter((p) => p.kind === 'ocean');

/** City pairs in the registry, in registry order (hub chips, other-pairs lists). */
export const POPULAR_PAIRS: [string, string][] = CANONICAL_CITY_PAIRS.map((p) => [p.a, p.b]);

/** Province pairs in the registry, in registry order. */
export const PROVINCE_PAIRS: [string, string][] = CANONICAL_PROVINCE_PAIRS.map((p) => [p.a, p.b]);

/** Country pairs in the registry, in registry order. */
export const COUNTRY_PAIRS: [string, string][] = CANONICAL_COUNTRY_PAIRS.map((p) => [p.a, p.b]);

/** Continent pairs in the registry, in registry order. */
export const CONTINENT_PAIRS: [string, string][] = CANONICAL_CONTINENT_PAIRS.map((p) => [p.a, p.b]);

/** Ocean pairs in the registry, in registry order. */
export const OCEAN_PAIRS: [string, string][] = CANONICAL_OCEAN_PAIRS.map((p) => [p.a, p.b]);

/**
 * Resolve two slugs against the registry. Returns the canonical pair and
 * whether the caller asked for it in reverse order (the proxy then
 * 301-redirects to the registry form), or null when the pair is
 * not published in either order.
 */
export function findCanonicalPair(
  a: string,
  b: string,
): { pair: CanonicalPair; reversed: boolean } | null {
  if (a === b) return null;
  const fwd = CANONICAL_PAIRS.find((p) => p.a === a && p.b === b);
  if (fwd) return { pair: fwd, reversed: false };
  const rev = CANONICAL_PAIRS.find((p) => p.a === b && p.b === a);
  if (rev) return { pair: rev, reversed: true };
  return null;
}
