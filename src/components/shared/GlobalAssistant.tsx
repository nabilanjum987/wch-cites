'use client';

// GlobalAssistant — the globe mascot as the ONLY chatbot launcher on
// every page (owner order, 20 Dec 2026: "doosra gola khatam kar do,
// ye chatbot ka kaam karega har page par"). Rendered once from the
// root layout, so every route carries the globe bottom-right; the
// old round CityAssistant launcher button is removed.
//
// Click routing, decided at click time when everything is mounted:
// - Pages that carry their own CityAssistant (home, country,
//   province, city) register document.body.dataset.wchPageAssistant;
//   the globe dispatches 'wch:open-assistant' and that page's panel
//   opens with its own snapshot, exactly as before.
// - Every other page gets the generic fallback panel below: same
//   CityAssistant UI and matcher, honest nulls (no invented values),
//   links to real hub pages.

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import CityAssistant, { type AssistantSnapshot } from '@/components/shared/CityAssistant';

// Loaded lazily as its own client chunk after first paint.
const GlobeMascot = dynamic(() => import('@/components/mascot/Mascot'), { ssr: false });

const FALLBACK_SNAPSHOT: AssistantSnapshot = {
  scopeName: 'WorldCityHub',
  countryCode: 'PK',
  basePath: '',
  topics: 'prayer times, gold and silver rates, petrol price and city pages',
  links: {
    prayerTimes: { label: 'Prayer times in Pakistan', href: '/pakistan/prayer-times' },
    weather: { label: 'Cities and live weather', href: '/cities' },
    rates: { label: 'Gold rate in Pakistan', href: '/pakistan/gold-rate' },
    events: { label: 'Events calendar', href: '/events' },
    emergency: { label: 'Pakistan page', href: '/pakistan' },
  },
  sectionLinks: {
    news: { label: 'News section', href: '/news' },
    sports: { label: 'News section', href: '/news' },
    economy: { label: 'Rates section', href: '/rates' },
    places: { label: 'Places section', href: '/places' },
    food: { label: 'Places section', href: '/places' },
    jobs: { label: 'Cities section', href: '/cities' },
    holidays: { label: 'Special days section', href: '/special-days' },
    glance: { label: 'Countries section', href: '/countries' },
  },
  prayerTimes: null,
  temp: null,
  feelsLike: null,
  weatherDesc: null,
  rainMm: null,
  goldPerGram: null,
  goldPerTola: null,
  police: null,
  ambulance: null,
  fire: null,
  eventsCount: 0,
};

// First path segments that are site sections, never a country, so a
// deep section URL does not get the city greeting. A city page is
// /country/province/city (3+ segments, country first).
const SECTION_ROOTS = new Set([
  'about', 'cities', 'clock-widgets', 'compare', 'conflicts', 'contact',
  'continents', 'countries', 'country', 'events', 'horoscope',
  'improve', 'my-location', 'news', 'oceans', 'personalities', 'places',
  'privacy', 'products', 'rates', 'sources', 'special-days', 'wonders',
]);

export default function GlobalAssistant() {
  const pathname = usePathname() ?? '/';
  const [fallbackOpen, setFallbackOpen] = useState(false);
  const segments = pathname.split('/').filter(Boolean);
  const cityPage = segments.length >= 3 && !SECTION_ROOTS.has(segments[0]);

  const openChat = () => {
    if (document.body.dataset.wchPageAssistant) {
      window.dispatchEvent(new CustomEvent('wch:open-assistant'));
    } else {
      setFallbackOpen(true);
    }
  };

  return (
    <>
      <GlobeMascot cityPage={cityPage} onOpen={openChat} />
      <CityAssistant
        snapshot={FALLBACK_SNAPSHOT}
        fallback
        open={fallbackOpen}
        onOpenChange={setFallbackOpen}
      />
    </>
  );
}
