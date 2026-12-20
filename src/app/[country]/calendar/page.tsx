import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/seo/JsonLd';
import { hubWebPageJsonLd } from '@/lib/seo/hub';
import { breadcrumbJsonLd, SITE_URL } from '@/lib/seo/breadcrumbs';
import CalendarYearClient from '@/components/calendar/CalendarYearClient';
import { countryParams } from '@/lib/static-params';
import {
  CALENDAR_COUNTRIES,
  getCalendarYear,
  todayInTimeZone,
  type CalendarEntry,
} from '@/lib/calendar';

// Country calendar (calendar family SAMPLE, 4 Nov 2026). Owner spec
// (3 Nov 2026): one full-year calendar per country with public holidays
// and approved events together, ICS + PDF downloads and a website
// embed, the WorldCityHub name and URL locked onto every surface.
// This sample ships Pakistan only: any other country slug 404s until
// the owner approves the sample and the family replicates by data.
// The page is deliberately NOT in the sitemap (sample gate: a route
// enters the sitemap only after owner approval).

export function generateStaticParams() {
  return countryParams();
}

interface PageProps {
  params: Promise<{ country: string }>;
}

function longDate(yyyyMmDd: string): string {
  const d = new Date(`${yyyyMmDd}T12:00:00Z`);
  return d.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { country } = await params;
  const cfg = CALENDAR_COUNTRIES[country];
  if (!cfg) return { title: 'Calendar | WorldCityHub' };
  const year = Number(todayInTimeZone(cfg.timeZone).slice(0, 4));
  const title = `${cfg.name} Calendar ${year}: Holidays & Events | WorldCityHub`;
  const description = `${cfg.name}'s public holidays and approved events for ${year} in one full-year calendar with Hijri dates, free ICS and PDF downloads, and a website embed.`;
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/${cfg.slug}/calendar` },
    openGraph: { title, description, url: `${SITE_URL}/${cfg.slug}/calendar`, siteName: 'WorldCityHub', type: 'website' },
  };
}

export default async function CountryCalendarPage({ params }: PageProps) {
  const { country } = await params;
  const cfg = CALENDAR_COUNTRIES[country];
  if (!cfg) notFound();

  const todayIso = todayInTimeZone(cfg.timeZone);
  const currentYear = Number(todayIso.slice(0, 4));
  const year = currentYear;

  // Every switchable year baked from the snapshot; ?year= is read in
  // the browser by CalendarYearClient (static conversion).
  const bakedYears: Record<number, Awaited<ReturnType<typeof getCalendarYear>>> = {};
  for (let y = 2025; y <= currentYear + 2; y++) {
    bakedYears[y] = await getCalendarYear(cfg, y);
  }
  const data = bakedYears[year];
  const calendarPath = `/${cfg.slug}/calendar`;
  const calendarUrl = `${SITE_URL}${calendarPath}`;
  const embedUrl = `${SITE_URL}/embed/calendar/${cfg.slug}`;

  const upcomingHolidays = data.holidays.filter((h) => h.date >= todayIso);
  const nextHoliday: CalendarEntry | undefined =
    year >= currentYear ? upcomingHolidays[0] ?? data.holidays[0] : undefined;

  const holidayListText = data.hasHolidayData
    ? data.holidays.map((h) => `${h.title} (${longDate(h.date)})`).join('; ')
    : '';

  const faqs: { q: string; a: string }[] = [
    {
      q: `Which public holidays are on the ${cfg.name} calendar for ${year}?`,
      a: data.hasHolidayData
        ? `The fixed-date national public holidays listed for ${year} are: ${holidayListText}. Islamic holidays such as Eid ul-Fitr, Eid ul-Adha, Ashura and Eid Milad-un-Nabi are set by official announcement each year, so they are added to this calendar when confirmed and are never guessed.`
        : `Holiday data for ${year} has not been added to WorldCityHub's calendar data yet, so this page lists no holidays for ${year} rather than filling the year by guesswork. Confirmed dates appear here as soon as they are part of the site's verified events and holidays data.`,
    },
    {
      q: `Does the ${cfg.name} calendar show Hijri (Islamic) dates?`,
      a: `Yes. Every holiday and event on this calendar also shows its Hijri date, worked out by converting the Gregorian date.${
        data.holidays[0]
          ? ` For example, ${data.holidays[0].title} falls on ${longDate(data.holidays[0].date)}, which is ${data.holidays[0].hijri}.`
          : ''
      } The Hijri date is a calendar conversion of the same day, shown beside it so both calendars can be read together.`,
    },
    {
      q: `How can I download the ${cfg.name} calendar for ${year}?`,
      a: `Use the download buttons on this page. The ICS file adds every ${year} holiday and event to Google Calendar, Apple Calendar or Outlook in one import. The PDF button saves a printable list of the whole year, month by month. Both files carry the WorldCityHub name and this page's address inside the file, so the source travels with the calendar wherever it is saved or shared.`,
    },
    {
      q: `Can I add the ${cfg.name} calendar to my own website?`,
      a: `Yes, free. Copy the embed code on this page and paste it where the calendar should appear; the widget shows the current month with its holidays and events. The widget always carries a WorldCityHub credit line at its foot. The credit is rendered inside the widget itself, so it stays with the calendar on every site that embeds it.`,
    },
    {
      q: `When is the next public holiday in ${cfg.name}?`,
      a: nextHoliday
        ? `The next public holiday on this calendar is ${nextHoliday.title} on ${longDate(nextHoliday.date)} (${nextHoliday.hijri}). It is one of the fixed-date national holidays carried in WorldCityHub's verified events and holidays data. Islamic holidays announced during the year are added when they are officially confirmed.`
        : `Open the ${currentYear} calendar to see the next upcoming public holiday in ${cfg.name}. Fixed-date national holidays are listed for the current year, and Islamic holidays are added when they are officially confirmed, never guessed in advance.`,
    },
  ];

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const breadcrumb = breadcrumbJsonLd([
    { name: 'WorldCityHub', path: '/' },
    { name: cfg.name, path: `/${cfg.slug}` },
    { name: 'Calendar', path: calendarPath },
  ]);


  return (
    <main className="min-h-screen bg-[#0a0f1e] text-white">
      <JsonLd data={hubWebPageJsonLd(`${cfg.name} Calendar ${year}`, calendarPath, `${cfg.name}'s public holidays and approved events for ${year} in one full-year calendar with Hijri dates, free ICS and PDF downloads, and a website embed.`)} />
      <JsonLd data={breadcrumb} />
      <JsonLd data={faqJsonLd} />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-400">
          <Link href="/" className="hover:text-white">Home</Link>
          <span className="text-gray-600"> / </span>
          <Link href={`/${cfg.slug}`} className="hover:text-white">{cfg.name}</Link>
          <span className="text-gray-600"> / </span>
          <span className="text-gray-100 font-medium">Calendar</span>
        </nav>

        <h1 id="wch-calendar-h1" className="mt-6 text-4xl font-bold sm:text-5xl">
          {cfg.name} Calendar {year}
        </h1>

        <section className="mt-6 max-w-3xl">
          <h2 className="text-xl font-semibold text-white">
            Every public holiday and approved event in {cfg.name} for {year}, in one calendar
          </h2>
          <p className="mt-3 leading-relaxed text-gray-300">
            This is {cfg.name}&apos;s full-year calendar on WorldCityHub: the fixed-date national
            public holidays and the events WorldCityHub has approved and verified, shown together
            month by month, each with its Hijri date beside it. The holidays and events come from
            the same data as the rest of the site, the verified events system behind every city
            events page. Dates are listed only when they are part of that data; a date is never
            invented to fill the calendar.
          </p>
          <p className="mt-3 leading-relaxed text-gray-300">
            Islamic holidays such as Eid ul-Fitr, Eid ul-Adha, Ashura and Eid Milad-un-Nabi are set
            by official announcement each year. Until a date is confirmed it does not appear here;
            when it is confirmed and verified, it joins this calendar like any other entry.
          </p>
        </section>

        <CalendarYearClient
          cfg={cfg}
          bakedYears={bakedYears}
          bakedYear={year}
          calendarPath={calendarPath}
          calendarUrl={calendarUrl}
          embedUrl={embedUrl}
        />

        <section className="mt-14 max-w-3xl">
          <h2 className="text-2xl font-bold text-white">Questions about the {cfg.name} calendar</h2>
          <div className="mt-4 space-y-6">
            {faqs.map((f) => (
              <div key={f.q}>
                <h3 className="text-lg font-semibold text-white">{f.q}</h3>
                <p className="mt-1.5 leading-relaxed text-gray-300">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14 max-w-3xl">
          <h2 className="text-2xl font-bold text-white">How this calendar is put together</h2>
          <p className="mt-3 leading-relaxed text-gray-300">
            Public holidays: the fixed-date national holidays are carried in WorldCityHub&apos;s
            own events data, sourced from the Government of {cfg.name} public holidays list, and
            are the same national dates shown on every city events page. Events: only listings
            that a person has checked against their source and marked approved and verified are
            shown, the same rule as the{' '}
            <Link href="/events" className="text-cyan-300 underline">events hub</Link>.
            Hijri dates are worked out by converting each Gregorian date with the Islamic
            calendar, not copied from a separate list.
          </p>
          <p className="mt-3 leading-relaxed text-gray-300">
            More for {cfg.name}: the{' '}
            <Link href={`/${cfg.slug}`} className="text-cyan-300 underline">{cfg.name} country page</Link>
            {' '}collects its cities, rates and guides; city events pages for{' '}
            <Link href="/pakistan/punjab/lahore/events" className="text-cyan-300 underline">Lahore</Link>,{' '}
            <Link href="/pakistan/sindh/karachi/events" className="text-cyan-300 underline">Karachi</Link>{' '}
            and{' '}
            <Link href="/pakistan/islamabad-capital-territory/islamabad/events" className="text-cyan-300 underline">Islamabad</Link>{' '}
            combine each city&apos;s own listings with these national dates.
          </p>
        </section>

        {/* Branding lock band */}
        <footer className="mt-14 rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
          <p className="text-lg font-bold text-white">WorldCityHub</p>
          <p className="mt-1 text-sm text-gray-300">
            This calendar is published by WorldCityHub. Its downloads and embeds always carry the
            WorldCityHub name and address.
          </p>
          <p className="mt-1 text-sm">
            <Link href={calendarPath} className="text-cyan-300 underline">{calendarUrl}</Link>
          </p>
        </footer>
      </div>
    </main>
  );
}
