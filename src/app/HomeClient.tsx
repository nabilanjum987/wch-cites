'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import SearchBar from '@/components/shared/SearchBar';
import FeaturedCitiesGrid from '@/components/home/FeaturedCitiesGrid';
import ExploreByContinent from '@/components/home/ExploreByContinent';
import ExploreByReligion from '@/components/home/ExploreByReligion';
import FeaturedWonders from '@/components/home/FeaturedWonders';
import OceansToday from '@/components/home/OceansToday';
import GlobalMarketSnapshot from '@/components/home/GlobalMarketSnapshot';
import FeaturedCountries from '@/components/home/FeaturedCountries';
import HeroClocks from '@/components/home/HeroClocks';
import DayNightBand from '@/components/home/DayNightBand';
import TrendCharts from '@/components/home/TrendCharts';
import WorldCapitals from '@/components/home/WorldCapitals';
import CityAssistant from '@/components/shared/CityAssistant';
import HeritageSpotlight from '@/components/home/HeritageSpotlight';
import AboutAndFooter from '@/components/home/AboutAndFooter';
import HoroscopeSection from '@/components/home/HoroscopeSection';
import CompareSection from '@/components/home/CompareSection';
import PersonalitiesPanel from '@/components/home/PersonalitiesPanel';
import PlacesPanel from '@/components/home/PlacesPanel';
import { ScrollAnimation } from '@/components/shared/AnimatedComponents';
import { COLORS } from '@/lib/design-system';

// Heritage Products stays OFF the home page for launch (owner check,
// 8 Nov 2026): its product pages are not live yet, so the section was
// a two-card teaser with icon art. Component and data stay intact;
// flip this to true the day the product pages open.
const SHOW_HERITAGE_PRODUCTS = false;

export default function Home({ newsSlot, ticker2Slot, myCitySlot, todaysWorldSlot, financeSlot, eventsSlot, economySlot, sportsSlot, conflictsSlot, factCardsSlot, pakistanHubSlot }: {
  newsSlot?: React.ReactNode; ticker2Slot?: React.ReactNode; myCitySlot?: React.ReactNode; todaysWorldSlot?: React.ReactNode; factCardsSlot?: React.ReactNode;
  financeSlot?: React.ReactNode; eventsSlot?: React.ReactNode; economySlot?: React.ReactNode; sportsSlot?: React.ReactNode; conflictsSlot?: React.ReactNode; pakistanHubSlot?: React.ReactNode;
}) {
  const handleCitySelect = (city: { country_slug: string; province_slug: string; city_slug: string }) => {
    if (city) window.location.href = `/${city.country_slug}/${city.province_slug}/${city.city_slug}`;
  };

  return (
    <>
      {/* ── HERO — WORLD TIME RIGHT NOW (§3) ── */}
      {/* Hero background is the plain section surface: the old aurora
          glow blobs + gradient headline were removed in the 20 Dec
          2026 visual self-check fix (no purple gradient / glow). */}
      <section className="home-hero t-bg relative flex items-center justify-center px-4 py-16 md:py-20 overflow-hidden">

          <div className="max-w-4xl mx-auto w-full z-10 text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight block t-text">
                Every City. Every Culture. Every Day.
              </h1>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
                className="text-base md:text-lg mb-8 max-w-2xl mx-auto leading-relaxed"
                style={{ color: COLORS.textSecondary }}>
                Live weather, prayer times, gold rates, local news and cultural heritage for cities across 195 countries, in one place, updated every day.
              </motion.p>
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}
                className="max-w-2xl mx-auto mb-10">
                <div className="backdrop-blur-md border rounded-2xl p-4"
                  style={{ backgroundColor: 'var(--hero-panel-bg)', borderColor: COLORS.border }}>
                  <SearchBar onCitySelect={handleCitySelect} />
                </div>
              </motion.div>
              {/* The hard-coded hero counters ("Cities 10247" etc.)
                  are REMOVED: they were invented figures. The hero is
                  now the spec's World Time — six flag-coloured clocks
                  plus the visitor's opt-in big clock (HeroClocks). */}
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.7 }}>
                <HeroClocks />
              </motion.div>
            </motion.div>
          </div>

      </section>

      {/* ── DAY/NIGHT WORLD BAND (owner addendum 2026-10-23, Polish
          Card 4) — directly under the hero; the terminator is computed
          from the live UTC clock, the six dots match the hero clocks. */}
      <DayNightBand />

      {/* ── §4 MY CITY + MAIN FLOW — CARD A RAIL (owner decision
          2026-10-23, supersedes the freeze for this layout): on lg+
          screens My City is a sticky right rail (~340px, sticks under
          the fixed header); below lg it stays the block right after
          the hero with Ticker 2 under it — the aside is FIRST in DOM
          so the mobile order is byte-identical to the frozen layout,
          and grid placement (not DOM order) puts it on the right on
          lg. The 340px column is reserved in the server-rendered
          grid, so the rail causes no layout shift (CLS 0). The H1
          stays in the hero; the rail is an <aside> with its own
          labelled heading (the panel's §4 h2).
          20 Dec 2026 self-check fix: the rail grid now ends after
          §8 Oceans. It previously ran the full page height, so on
          desktop the reserved 340px column sat blank beside ~78%
          width content for most of the page. From §9 Countries on,
          sections are full width (their inner max-w-6xl centres as
          on every other page) and the rail sticks only through the
          opening sections. Mobile DOM order is unchanged. */}
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-6">
        <aside aria-label="My City" className="rail-scroll lg:col-start-2 lg:row-start-1 lg:self-start lg:sticky lg:top-20 lg:z-30 lg:max-h-[calc(100vh-5rem)] lg:overflow-y-auto">
          {myCitySlot}
        </aside>
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">

      {/* ── TICKER 2 — WEBSITE LIVE (WP2 Slice 1) ──
          Placement LOCKED by the frozen spec: directly under the
          My City panel (§4). */}
      {ticker2Slot}

      {/* ── §5 TODAY'S WORLD — server slot (Q5) ── */}
      <Section bg="dark" title="Today's World"
        desc="One planet, one day. Right now the sun is about to rise somewhere, one city is baking and another is freezing, and somewhere a whole country has the day off. These lines are computed live from weather stations across a sixteen-city world sample, and they change every day.">
        {todaysWorldSlot}
        {factCardsSlot}
      </Section>

      {/* ── §6 WONDERS (Q5 — deep links HOLD per L1) ── */}
      <Section bg="darker" title="Seven Wonders of the World"
        desc="Seven structures built across forty-five centuries. A wall that took 1,000 years to build. A tomb that took 22 years and 20,000 workers. A colosseum that held 80,000 spectators in 80 AD. Each wonder on WorldCityHub is getting its own page with visiting conditions, photography guides and architectural detail.">
        <FeaturedWonders />
      </Section>

      {/* ── §7 CONTINENTS (Q5) ── */}
      <Section bg="dark" title="Explore by Continent"
        desc="Seven continents. 195 countries. Thousands of cities. Asia alone holds more than half the world's population. Every continent leads to its countries, every country to its provinces, and every province to its cities. Together they form a complete geographical tree, from the largest landmass to the smallest city street.">
        <ExploreByContinent />
      </Section>

      {/* ── §8 OCEANS (Q5 — deep links HOLD per L1) ── */}
      <Section bg="darker" title="Five Oceans: One World Ocean"
        desc="The Pacific alone covers more area than every landmass on earth combined. The Indian Ocean's monsoon season determines whether hundreds of millions of South Asians have enough water to grow food. The Arctic is melting at a rate that will redraw coastlines within this century. Each ocean is getting its own page with live surface conditions, marine life, seasonal patterns, and the cities that live by what happens offshore.">
        <OceansToday />
      </Section>

        </div>
      </div>

      {/* ── §9 COUNTRIES (Q5) ── */}
      <Section bg="dark" title="Countries of the World"
        desc="Each sovereign nation gets a dedicated page covering its provinces, major cities, economy dashboard, cultural heritage, national teams, neighbouring countries, and faith landscape. The country page brings all of this together in one place, so you can understand a nation before you visit, invest or relocate.">
        <FeaturedCountries />
      </Section>

      {/* ── §9A WORLD CAPITALS (Q5 — Sayyed's amendment) ── */}
      <div id="capitals">
      <Section bg="darker" title="World Capitals"
        desc="Capitals are where a country keeps its government, its oldest streets and usually its biggest airport. 'Capital of…' is also one of the most-asked questions on the web. Here each capital shows its flag, its local time right now and its current temperature. Islamabad links through to the published Pakistan page; the other country pages are still in preparation, so those capitals are shown without links for now.">
        <WorldCapitals />
      </Section>
      </div>

      {/* ── §10 CITIES (Q5 — published cities only; anchor added by
          Polish Card 5 so the navbar's Cities link lands here) ── */}
      <div id="cities">
      <Section bg="dark" title="Cities of the World: Live"
        desc="Every published city on WorldCityHub carries live weather, prayer times, gold and currency rates, local news and events. These are the same figures you see on these cards, updated through the day. Click any city to open its full page.">
        <FeaturedCitiesGrid />
      </Section>
      </div>

      {/* ═══ PANELS II (Q6) — frozen order §11–§24 ═══
          Removed in this pass (not in the frozen 24): "Global Pulse"
          (LiveGlobalStats — carried invented summary figures), the
          old Prayer Times strip (hard-coded prayer strings + links to
          unpublished cities), "Weather Extremes" (its live extremes
          live on in §5), and DidYouKnow. */}

      {/* ── §11 FAITHS / PRAYER HUB (anchor for the nav, link map §2) ──
          B12: the old AllFaithsToday strip was removed, and its
          component file was DELETED on 6 Nov 2026 (before-8 cleanup).
          Its cards hard-coded June 2026 dates and date-specific
          events (Feast of St. John the Baptist, International
          Olympic Day, ...), and no live source in the codebase feeds
          all seven calendars: Aladhan covers Hijri only, the prayer
          page's Panchang is a day-of-year approximation (not a true
          tithi), and Nanakshahi has no codebase method at all.
          Updating only some cards, or keeping June events under
          current dates, would still be false, and a hidden file
          carrying a stale hard-coded Hijri date ("24 Dhul Hijjah
          1446 AH") was a trap for any future re-enable. A
          multi-faith today strip returns only as a fresh component
          computed from a live feed; the live per-faith dates the
          site does compute today live in CountryClient (Intl
          calendars, rendered only when the runtime resolves them).
          The section description below does not claim today's
          seven-calendar dates. */}
      <div id="faiths">
      <Section bg="darker" title="The World by Faith"
        desc="Religion shapes how 8 billion people measure time, name their days, build their cities, and mark the passages of life. WorldCityHub covers all seven major traditions: prayer schedules for Muslims, mass times for Christians, puja timings for Hindus, Shabbat for Jews, meditation sessions for Buddhists, Nitnem for Sikhs. Below: the seven traditions, and today's prayer times for every published city.">
        <ExploreByReligion />
      </Section>
      </div>

      {/* ── §12 FINANCE — anchor per link map; figures INSIDE the panel ── */}
      <div id="finance">
      <Section bg="dark" title="Live Market Rates"
        desc="Gold at London fix. Bitcoin's 24-hour move. Brent crude after OPEC's last decision. Eight major currency pairs against the dollar. The Fear and Greed Index, which shows what the market is feeling right now. Every figure links through to the full rates page where you can convert to local currency, calculate Zakat, and track 30-day price history.">
        <GlobalMarketSnapshot />
        {financeSlot}
        <TrendCharts />
      </Section>
      </div>

      {/* ── §13 EVENTS — server slot ── */}
      <div id="events">
      <Section bg="darker" title="Events and Holidays"
        desc="What is on, and who has the day off. Public holidays are the skeleton of a city's week. They decide its traffic, its markets and its mood before a single event is announced. These are the real holidays falling today and over the next seven days, from the world holiday feed.">
        {eventsSlot}
      </Section>
      </div>

      {/* ── §14 NEWS — category tabs, server slot ── */}
      <div id="news">
      <Section bg="dark" title="Live Updates: News by Category"
        desc="Events that matter, sorted the way you actually follow them: your country, your money, your health, your team. Pick a category; the headlines are the latest the wire services have published, and every one opens on the full news page with its source.">
        {newsSlot}
      </Section>
      </div>

      {/* ── §15 HOROSCOPE ── */}
      <Section bg="darker" title="Stars, Signs and Sacred Calendars"
        desc="Seven traditions. One sky. Whether you follow Western astrology, the Chinese zodiac, Vedic Jyotish, the Islamic Hijri calendar, the Hebrew Mazalot, Buddhist Era dating or the Sikh Nanakshahi calendar, today's date, your sign, and this year's character are all here.">
        <HoroscopeSection />
      </Section>

      {/* ── §16 PERSONALITIES — published profiles only ── */}
      <Section bg="dark" title="Personalities"
        desc="Cities are remembered by their people. These are the full published profiles on WorldCityHub today: the lives, the work and the arguments, written in full. More profiles join as each one is verified and completed.">
        <PersonalitiesPanel />
      </Section>

      {/* ── §17 PLACES — links HOLD ── */}
      <Section bg="darker" title="Places Worth Knowing"
        desc="Some places hold a whole civilisation in one courtyard. A mosque built for an emperor, a capital's tent of marble, a city abandoned for four thousand years. Each card shows the weather at that exact spot right now; full place pages are in preparation.">
        <PlacesPanel />
      </Section>

      {/* ── §18 HERITAGE PRODUCTS — hidden for launch, see
          SHOW_HERITAGE_PRODUCTS above ── */}
      {SHOW_HERITAGE_PRODUCTS && (
      <Section bg="dark" title="Heritage Products"
        desc="A Lahori Khussa takes seven days of hand-stitching by a craftsman who learned the technique from his father, who learned it from his. A Kashmiri Pashmina shawl takes six months on a handloom. Murano glass has been blown on the same Venetian island since the 13th century. These are the objects cities are remembered by long after the news cycle has moved on.">
        <HeritageSpotlight />
      </Section>
      )}

      {/* ── §19 ECONOMY — server slot ── */}
      <Section bg="darker" title="Economy: World"
        desc="Five numbers describe an economy before any headline does: how big it is, how fast it is growing, what inflation is doing to its kitchens, how many of its people are out of work, and how many people it feeds. These are the world's, straight from the World Bank, each with its data year.">
        {economySlot}
      </Section>

      {/* ── §20 SPORTS — server slot ── */}
      <div id="sports">
      <Section bg="dark" title="Sports"
        desc="The world's game, live. Football, cricket, basketball and tennis, wherever they are being played. These are the major fixtures from today's world sport, from the live sports feed, and every card opens the sports news page.">
        {sportsSlot}
      </Section>
      </div>

      {/* ── §21 COMPARE — moved UP by the Stage 2 order ruling
          (2026-11-03): Compare sits above Conflicts, which closes
          the content sections. The #compare anchor moves with it;
          nav and deep links still resolve. ── */}
      <div id="compare">
      <Section bg="darker" title="Compare Cities"
        desc="Two cities, one screen, no arguments left unsettled. Live weather, air quality and prayer times side by side, with a verdict drawn only from measured figures. Start with the classic pairing, Lahore against Karachi, or pick your own pairing from the published cities.">
        <CompareSection />
      </Section>
      </div>

      {/* ── §22 CONFLICTS — server slot; hub link only. LAST content
          section (Stage 2 order ruling, 2026-11-03). ── */}
      <Section bg="dark" title="Conflicts and Displacement"
        desc="Behind every conflict headline is a count of people who cannot go home. These are the United Nations' own displacement figures: refugees, the internally displaced, asylum seekers and the stateless. They are kept current on the conflicts hub with whitelisted sources and a standing peace-efforts record.">
        {conflictsSlot}
      </Section>

      {/* ── §23 MY LOCATION ── */}
      <Section bg="darker" title="Your City, Your Page"
        desc="One tap and this page knows your city: your nearest published city, with its weather, its prayers and its rates, worked out on your device and never saved anywhere.">
        <Link href="/my-location"
          className="inline-flex items-center gap-2 rounded-full bg-cyan-500/90 hover:bg-cyan-400 px-6 py-3 text-sm font-semibold t-onbrand transition-colors no-underline">
          Open My Location →
        </Link>
      </Section>

      {/* ── Pakistan hub links (server slot from page.tsx): content
          order is sections, then hub links, then About, then the
          layout footer. This block previously rendered below the
          footer. ── */}
      {pakistanHubSlot}

      {/* ── §24 ABOUT (site footer now comes from the root layout) ── */}
      <AboutAndFooter />

      {/* ── B9: Homepage Assistant — floating widget only, no new page
          section (no design change). The homepage carries no single
          city/country live panel, so every live field is null and the
          bot answers "I don't have that yet" + the real section or
          page — it never repeats a city figure as a world figure. */}
      <CityAssistant
        snapshot={{
          scopeName: 'WorldCityHub',
          countryCode: '',
          basePath: '',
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
          links: {
            prayerTimes: { label: 'Cities of the World section', href: '#cities' },
            weather: { label: 'Cities of the World section', href: '#cities' },
            rates: { label: 'Live market rates section', href: '#finance' },
            events: { label: 'Events and holidays section', href: '#events' },
            emergency: { label: 'Cities of the World section', href: '#cities' },
          },
          topics: 'cities, capitals, rates, news and comparisons',
          extraFacts: [
            {
              keywords: ['capital'],
              answer: 'The World Capitals section below lists live capitals with their flag, local time and current temperature. Islamabad links to the published Pakistan page; the other country pages are still in preparation, so those capitals are shown without links for now.',
              link: { label: 'World Capitals section', href: '#capitals' },
            },
            {
              keywords: ['compare', 'comparison', 'versus'],
              answer: 'The Compare Cities section below compares two cities side by side on live weather, air quality and prayer times.',
              link: { label: 'Compare Cities section', href: '#compare' },
            },
            {
              keywords: ['find a city', 'search'],
              answer: 'Use the search bar at the top of this page to find any published city, or browse the Cities of the World section below.',
              link: { label: 'Cities of the World section', href: '#cities' },
            },
          ],
          sectionLinks: {
            news: { label: 'Live news section', href: '#news' },
            sports: { label: 'Sports section', href: '#sports' },
            economy: { label: 'Live market rates section', href: '#finance' },
            places: { label: 'Cities of the World section', href: '#cities' },
            food: { label: 'Cities of the World section', href: '#cities' },
            jobs: { label: 'Cities of the World section', href: '#cities' },
            holidays: { label: 'Events and holidays section', href: '#events' },
            glance: { label: 'Cities of the World section', href: '#cities' },
          },
        }}
      />
    </>
  );
}

function Section({ bg, title, desc, children }: {
  bg: 'dark' | 'darker'; title: string; desc?: string; children: React.ReactNode;
}) {
  return (
    <ScrollAnimation>
      <section className={`py-14 px-4 ${bg === 'dark' ? 't-bg' : 't-bg-2'}`}>
        <div className="max-w-6xl mx-auto">
          {title && (
            <motion.h2
              initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }} viewport={{ once: true }}
              className="text-2xl md:text-3xl font-bold t-text mb-3">
              {title}
            </motion.h2>
          )}
          {desc && (
            <p className="sub-desc max-w-3xl">
              {desc}
            </p>
          )}
          {children}
        </div>
      </section>
    </ScrollAnimation>
  );
}
