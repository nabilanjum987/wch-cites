'use client';

// Continents panel (§7). Cards link to the countries hub filtered by
// continent (link map §7 — READY pattern: /countries?continent={slug}).
// Exception since 4 Nov 2026: Asia has a full continent guide at
// /continents/asia (the golden continent template), so the Asia card
// links there instead of the filtered countries hub.
// The previous version showed invented "cities" counts per continent;
// those fabricated figures are removed.
// Homepage-imagery pass (2026-10-28): each tile now carries a real
// photo of its continent (vendored under public/images/home28/;
// licence + creator records in
// docs/media-registry/subjects/homepage-imagery-2026-10-28.json).
// Credits for all seven photos are listed under the grid.
// Stage 3 card standard (2026-11-03): the photo is a clean block at
// the top of the card with nothing overlaid on it. A small lucide
// icon sits beside the continent name below the photo (emoji labels
// removed in the 20 Dec 2026 self-check fix; images load eagerly at
// low priority so cards never render photo-blank). The North
// America photo is anchored to the top of its frame: the Statue of
// Liberty asset is well framed at source, and the old wide, short
// crop cut the statue; top anchoring keeps the whole statue, torch
// to pedestal, in frame.

import Link from 'next/link';
import { Globe, Snowflake } from 'lucide-react';

const CONTINENTS = [
  { name: 'Asia',          color: '#FF6B35', desc: 'Largest continent', slug: 'asia',
    img: '/images/home28/cont-asia.webp', imgAlt: 'The Great Wall of China winding over green hills' },
  { name: 'Africa',        color: '#F7B731', desc: 'Richest biodiversity',    slug: 'africa',
    img: '/images/home28/cont-africa.webp', imgAlt: 'Mount Kilimanjaro rising above the Amboseli plain' },
  { name: 'Europe',        color: '#4ECDC4', desc: 'Art & culture hub',          slug: 'europe',
    img: '/images/home28/cont-europe.webp', imgAlt: 'The Colosseum in Rome' },
  { name: 'North America', color: '#45B7D1', desc: 'Arctic to Caribbean',      slug: 'north-america',
    img: '/images/home28/cont-namerica.webp', imgAlt: 'The Statue of Liberty in New York Harbour', imgPos: 'object-top' },
  { name: 'South America', color: '#96CEB4', desc: 'Amazon & the Andes',     slug: 'south-america',
    img: '/images/home28/cont-samerica.webp', imgAlt: 'Machu Picchu above the Urubamba valley' },
  { name: 'Oceania',       color: '#FFEAA7', desc: 'Pacific & Australia',         slug: 'oceania',
    img: '/images/home28/cont-oceania.webp', imgAlt: 'Sydney Opera House on the harbour' },
  { name: 'Antarctica',    color: '#DFE6E9', desc: 'The frozen continent',            slug: 'antarctica',
    img: '/images/home28/cont-antarctica.webp', imgAlt: 'McMurdo Station in Antarctica, seen from Observation Hill' },
];

const CREDITS = 'Photos: Asia · Velatrix · CC0; Africa · Sergey Pesterev · CC BY-SA 4.0; Europe · Diliff · CC BY-SA 2.5; North America · William Warby · CC BY 2.0; South America · Martin St-Amant · CC BY-SA 3.0; Oceania · Diliff · CC BY-SA 3.0; Antarctica · owamux · CC BY 2.0 (all via Wikimedia Commons).';

export default function ExploreByContinent() {
  return (
    <div className="mb-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {CONTINENTS.map((c) => (
          // Asia spans two columns on lg so seven cards fill two
          // complete rows instead of leaving a blank grid slot.
          <Link key={c.slug} href={c.slug === 'asia' ? '/continents/asia' : `/countries?continent=${c.slug}`} className={`no-underline group ${c.slug === 'asia' ? 'lg:col-span-2' : ''}`}>
            <div className="rounded-2xl overflow-hidden border transition-all group-hover:scale-[1.02] h-full"
              style={{ background: `linear-gradient(135deg, ${c.color}20, var(--bg))`, borderColor: `${c.color}30` }}>
              <div className="relative h-36 overflow-hidden t-panel-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.img} alt={c.imgAlt} width={900} height={600} loading="eager" decoding="async" className={`absolute inset-0 h-full w-full object-cover ${'imgPos' in c && c.imgPos ? c.imgPos : ''}`} />
              </div>
              <div className="p-3">
                <div className="flex items-center gap-1.5">
                  {c.slug === 'antarctica'
                    ? <Snowflake className="w-4 h-4 t-text-50" aria-hidden="true" />
                    : <Globe className="w-4 h-4 t-text-50" aria-hidden="true" />}
                  <div className="t-text font-bold text-sm">{c.name}</div>
                </div>
                <div className="sub-desc mt-0.5">{c.desc}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
      <p className="text-[11px] t-text-40 mt-3">{CREDITS}</p>
    </div>
  );
}
