import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { findCanonicalPair } from '@/lib/compare-pairs';

// P8 — the root layout cannot see a child page's route params, so the
// request pathname is passed to server components as a request header.
// Only the ticker's prayer entry reads it (via TickerBarSlot, the
// Suspense-wrapped child of the root layout); the proxy changes
// nothing else about the request or response.
//
// final30 B11 — 301 from the legacy Islamabad alias to its canonical page.
// /pakistan/islamabad/islamabad renders only a thin Coming Soon shell:
// the city dataset (CITY_DB) has no such key — the canonical key is
// /pakistan/islamabad-capital-territory/islamabad, which renders the
// full city guide (population, weather, prayer times, gold, news,
// events, economy). The alias must therefore consolidate to the
// canonical URL instead of lingering as thin duplicate content.
//
// Why here, not a separate middleware file: Next.js 16 allows only ONE
// of proxy.ts / middleware.ts — both files together fail the build
// ("Both middleware file and proxy file are detected"). So the 301
// lives in this proxy, checked first; every other request falls
// through to the P8 header behaviour below. next.config's
// permanent:true emits a 308, and the page-level redirect() helper
// emits a 307 — the item specifies a 301, so the status is set
// explicitly here.
export function proxy(req: NextRequest) {
  // Part E domain consolidation (8 Nov 2026): the site's canonical
  // home is now worldcityhub.com. Any request that still arrives on
  // the old vercel.app host is 301-redirected to the same path and
  // query on the new domain, so every indexed or shared vercel.app
  // URL consolidates onto its worldcityhub.com twin. This rule is
  // the one place the old host string may appear: it is the SOURCE
  // of the redirect, never a canonical target. It is checked before
  // every other rule, and it cannot fire for the new domain or for
  // localhost. The status is set explicitly because next.config's
  // permanent:true emits a 308.
  const requestHost = (req.headers.get('host') ?? '').split(':')[0];
  if (requestHost === 'worldcityhub.vercel.app') {
    const url = req.nextUrl.clone();
    url.protocol = 'https:';
    url.hostname = 'worldcityhub.com';
    url.port = '';
    return NextResponse.redirect(url, 301);
  }
  // Compare reversed pairs (B6): the canonical registry in
  // lib/compare-pairs.ts publishes each pair in ONE order only. A
  // reversed URL (e.g. /compare/karachi-vs-lahore) 301-redirects to
  // the registry form here, because the page-level permanentRedirect
  // helper emits a 308 and the item specifies a 301, the same reason
  // as the B11 alias below. Pairs outside the registry fall through
  // so the page can 404 them; forward pairs fall through to render.
  if (req.nextUrl.pathname.startsWith('/compare/')) {
    const slug = req.nextUrl.pathname.slice('/compare/'.length).replace(/\/$/, '');
    const parts = slug.split('-vs-');
    if (parts.length === 2) {
      const resolvedPair = findCanonicalPair(parts[0], parts[1]);
      if (resolvedPair?.reversed) {
        const url = req.nextUrl.clone();
        url.pathname = `/compare/${resolvedPair.pair.slug}`;
        return NextResponse.redirect(url, 301);
      }
    }
  }
  if (
    req.nextUrl.pathname === '/pakistan/islamabad/islamabad' ||
    req.nextUrl.pathname === '/pakistan/islamabad/islamabad/'
  ) {
    const url = req.nextUrl.clone();
    url.pathname = '/pakistan/islamabad-capital-territory/islamabad';
    return NextResponse.redirect(url, 301);
  }
  // Province abbreviation alias (4 Nov 2026): 'kpk' is the universal
  // abbreviation visitors type for Khyber Pakhtunkhwa, whose canonical
  // slug is 'khyber-pakhtunkhwa'. Without this 301 the abbreviation
  // lands on the honest "guide in preparation" state, a dead end for a
  // full guide that exists. Same explicit-301 mechanism as B11 above.
  if (
    req.nextUrl.pathname === '/pakistan/kpk' ||
    req.nextUrl.pathname === '/pakistan/kpk/'
  ) {
    const url = req.nextUrl.clone();
    url.pathname = '/pakistan/khyber-pakhtunkhwa';
    return NextResponse.redirect(url, 301);
  }
  // Duplicate-person consolidation (owner decision, 28 Oct 2026, final):
  // `abdus-salam` → `dr-abdus-salam`, `muhammad-ali-jinnah` →
  // `quaid-e-azam-jinnah`. Same mechanism as the B11 alias above:
  // explicit 301 (Next's permanent:true would emit 308, redirect()
  // would emit 307). The survivor URLs are deliberately NOT in this
  // map — no redirect loops. Trailing-slash variants included, as
  // with B11. The loser rows stay in the database (history); the
  // proxy is the single mechanism that retires their URLs.
  if (
    req.nextUrl.pathname === '/personalities/abdus-salam' ||
    req.nextUrl.pathname === '/personalities/abdus-salam/'
  ) {
    const url = req.nextUrl.clone();
    url.pathname = '/personalities/dr-abdus-salam';
    return NextResponse.redirect(url, 301);
  }
  if (
    req.nextUrl.pathname === '/personalities/muhammad-ali-jinnah' ||
    req.nextUrl.pathname === '/personalities/muhammad-ali-jinnah/'
  ) {
    const url = req.nextUrl.clone();
    url.pathname = '/personalities/quaid-e-azam-jinnah';
    return NextResponse.redirect(url, 301);
  }
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-wch-pathname', req.nextUrl.pathname);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
