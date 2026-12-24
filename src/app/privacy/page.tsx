import type { Metadata } from 'next';
import Link from 'next/link';

// /privacy: created in Q8 (link map §24). Truth pass 22 Dec 2026
// (Batch A10): this is a static site, so live data is fetched from
// the visitor's browser, not by our servers. The previous wording
// claimed the opposite and has been corrected; providers are named
// from the code (Open-Meteo, gold-api.com, ExchangeRate-API,
// CoinGecko, Aladhan, OpenStreetMap/Nominatim/Overpass, Google Maps
// embeds, GNews, TheSportsDB, ipwho.is, wttr.in, jsDelivr currency
// data, Nager.Date). Publisher name/email: owner decision pending,
// shown as an honest placeholder on the page, never invented.

export const metadata: Metadata = {
  title: 'Privacy Policy | WorldCityHub',
  description:
    'WorldCityHub privacy: live data is fetched from your browser from named providers, no analytics trackers, and form submissions are kept only for human review.',
  alternates: { canonical: 'https://worldcityhub.com/privacy' },
  openGraph: {
    title: 'Privacy Policy | WorldCityHub',
    description:
      'Live data is fetched from your browser from named providers, no analytics trackers are installed, and form submissions are kept only for human review.',
    url: 'https://worldcityhub.com/privacy',
    siteName: 'WorldCityHub',
    type: 'website',
  },
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#0a0e1a] text-white px-6 py-16">
      <div className="max-w-3xl mx-auto">
        <p className="text-cyan-400 text-sm font-semibold uppercase tracking-wide mb-3">Privacy</p>
        <h1 className="text-4xl md:text-5xl font-bold mb-6">Privacy policy</h1>
        <div className="space-y-5 text-white/70 leading-relaxed">
          <h2 className="text-2xl font-bold text-white pt-2">Your location and the My Location page</h2>
          <p>
            The <Link href="/my-location" className="text-cyan-300 hover:underline">My Location</Link> page
            and the optional &ldquo;your city&rdquo; features ask your browser for your location only
            when you choose to share it. We do not store your coordinates and this static site
            has no server of ours to send them to. To show your place name, weather and prayer
            times, your browser sends those coordinates directly to the data providers named
            below (OpenStreetMap Nominatim and Overpass, Open-Meteo and Aladhan), so those
            providers receive the coordinates and your IP address for that request. If you
            decline location sharing, the site works the same, with a default city, and no
            coordinates are sent anywhere.
          </p>
          <h2 className="text-2xl font-bold text-white pt-2">No analytics or advertising trackers</h2>
          <p>
            As of today, this site runs no Google Analytics, no advertising trackers and
            no social-media pixels. If that ever changes, this page will be updated first
            and the change will be named here.
          </p>
          <h2 className="text-2xl font-bold text-white pt-2">The improvement form</h2>
          <p>
            If you submit the <Link href="/improve" className="text-cyan-300 hover:underline">improvement form</Link>,
            the text you write, and a name or email only if you choose to include one,
            is stored in our database so a human can review it and verify it against a
            source. Submissions are never published automatically and are never sold or
            shared. Ask via the same form if you want a submission removed.
          </p>
          <h2 className="text-2xl font-bold text-white pt-2">Live data is fetched from your browser</h2>
          <p>
            WorldCityHub is a static website: there is no WorldCityHub server fetching live
            data on your behalf. When a page shows live weather, prayer times, gold and silver
            rates, currency rates, news or sports, your browser requests that data directly
            from third-party providers. Each provider therefore sees your IP address, your
            browser type and the request itself (for example the city whose weather you are
            viewing), under that provider&apos;s own privacy policy. We do not receive or store
            a copy of those requests.
          </p>
          <p>
            The providers your browser may contact on this site include: Open-Meteo (weather),
            gold-api.com (gold and silver spot prices), ExchangeRate-API (currency rates),
            CoinGecko (crypto prices and a gold-price fallback), Aladhan (prayer times on some
            pages), OpenStreetMap (map embeds, place lookup and nearby places), Google Maps
            (map embeds where shown), GNews (headlines), TheSportsDB (sports), ipwho.is
            (approximate country from your IP address, used to pick a news edition), wttr.in
            (stadium weather), jsDelivr (historical currency data) and Nager.Date (public
            holidays). The <Link href="/sources" className="text-cyan-300 hover:underline">Sources page</Link> names
            the data behind each section. Map embeds load from OpenStreetMap or Google when the
            page opens, so those services receive a request even if you do not interact with
            the map.
          </p>
          <p>
            Our hosting provider, Cloudflare, delivers these pages and processes standard
            request logs (such as IP address and browser type) to serve and protect the site.
          </p>
          <h2 className="text-2xl font-bold text-white pt-2">Who publishes this site</h2>
          <p>
            Publisher name and contact email: <strong className="text-white">to be added by the
            site owner</strong>. Until that is published here, use the{' '}
            <Link href="/improve" className="text-cyan-300 hover:underline">improvement form</Link> or the{' '}
            <Link href="/contact" className="text-cyan-300 hover:underline">contact page</Link> to reach us.
            We would rather show this gap honestly than print a name or address that is not
            confirmed.
          </p>
          <h2 className="text-2xl font-bold text-white pt-2">Accounts</h2>
          <p>
            WorldCityHub has no user accounts and asks for no passwords, payment details
            or personal documents anywhere on the site.
          </p>
        </div>
      </div>
    </main>
  );
}
