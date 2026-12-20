// Internal links to the five Pakistan research hubs (20 Dec 2026),
// shared by home, the Pakistan country page and the Pakistan rates
// page so the new pages are reachable from the site's main hubs.
import Link from 'next/link';
import { HUB_LINKS } from '@/lib/data/pakistan-hubs';

export default function PakistanHubLinks() {
  return (
    <section aria-label="Pakistan today" className="bg-[#0a0e1a] px-4 py-12 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-2xl font-bold">Pakistan today: prayer, gold, silver, dollar and petrol</h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-gray-300">
          The five figures Pakistan checks every day, each on its own live page: namaz timings for
          eleven cities, the gold and silver rates per tola, the dollar rate with a converter,
          and the OGRA-notified petrol price.
        </p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {HUB_LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="block rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-cyan-300 hover:border-amber-400"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
