'use client';

// Calendar year live layer (static conversion): every year's data is
// baked into the page props from the snapshot; ?year= is read in the
// browser and the view switches client-side. "Today" is recomputed
// in the country's timezone on the visitor's device, so the
// highlight and next-holiday card never go stale between rebuilds.
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import CalendarYear from './CalendarYear';
import CalendarActions from './CalendarActions';
import {
  todayInTimeZone,
  type CalendarCountry,
  type CalendarEntry,
  type CalendarYearData,
} from '@/lib/calendar';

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

export default function CalendarYearClient({
  cfg,
  bakedYears,
  bakedYear,
  calendarPath,
  calendarUrl,
  embedUrl,
}: {
  cfg: CalendarCountry;
  bakedYears: Record<number, CalendarYearData>;
  bakedYear: number;
  calendarPath: string;
  calendarUrl: string;
  embedUrl: string;
}) {
  const [year, setYear] = useState(bakedYear);
  const [todayIso, setTodayIso] = useState(() => todayInTimeZone(cfg.timeZone));

  useEffect(() => {
    const read = () => {
      setTodayIso(todayInTimeZone(cfg.timeZone));
      const raw = Number(new URLSearchParams(window.location.search).get('year'));
      const currentYear = Number(todayInTimeZone(cfg.timeZone).slice(0, 4));
      const resolved =
        Number.isInteger(raw) && raw >= 2025 && raw <= currentYear + 2 && bakedYears[raw]
          ? raw
          : currentYear;
      setYear(resolved);
      const h1 = document.getElementById('wch-calendar-h1');
      if (h1) h1.textContent = `${cfg.name} Calendar ${resolved}`;
      document.title = `${cfg.name} Calendar ${resolved}: Holidays & Events | WorldCityHub`;
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [bakedYears, cfg]);

  const currentYear = Number(todayIso.slice(0, 4));
  const data = bakedYears[year] ?? bakedYears[bakedYear];
  const yearHref = (y: number) => (y === currentYear ? calendarPath : `${calendarPath}?year=${y}`);
  const nextHoliday: CalendarEntry | undefined = useMemo(() => {
    if (year < currentYear) return undefined;
    return data.holidays.filter((h) => h.date >= todayIso)[0] ?? data.holidays[0];
  }, [data, todayIso, year, currentYear]);

  const switchYear = (e: React.MouseEvent, y: number) => {
    e.preventDefault();
    setYear(y);
    window.history.pushState(null, '', yearHref(y));
    const h1 = document.getElementById('wch-calendar-h1');
    if (h1) h1.textContent = `${cfg.name} Calendar ${y}`;
    document.title = `${cfg.name} Calendar ${y}: Holidays & Events | WorldCityHub`;
  };

  return (
    <>
      <div className="mt-8 flex flex-wrap items-stretch gap-4">
        <nav aria-label="Calendar year" className="flex items-center gap-2">
          {year - 1 >= 2025 && bakedYears[year - 1] && (
            <Link
              href={yearHref(year - 1)}
              onClick={(e) => switchYear(e, year - 1)}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-gray-200 hover:text-white"
            >
              {year - 1}
            </Link>
          )}
          <span className="rounded-xl border border-cyan-300/50 bg-cyan-300/10 px-4 py-2 text-sm font-bold text-cyan-200">
            {year}
          </span>
          {year + 1 <= currentYear + 2 && bakedYears[year + 1] && (
            <Link
              href={yearHref(year + 1)}
              onClick={(e) => switchYear(e, year + 1)}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-gray-200 hover:text-white"
            >
              {year + 1}
            </Link>
          )}
        </nav>
        {nextHoliday && (
          <div className="rounded-xl border border-emerald-300/30 bg-emerald-300/10 px-4 py-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-emerald-300">Next public holiday</span>
            <p className="text-sm font-semibold text-white">
              {nextHoliday.title} · {longDate(nextHoliday.date)} · {nextHoliday.hijri}
            </p>
          </div>
        )}
      </div>

      {!data.hasHolidayData && (
        <div className="mt-8 max-w-3xl rounded-2xl border border-amber-300/30 bg-amber-300/10 p-6">
          <h2 className="text-lg font-semibold text-amber-200">Holiday data for {year} is not published here yet</h2>
          <p className="mt-2 leading-relaxed text-gray-200">
            WorldCityHub&apos;s calendar data does not carry a confirmed holiday list for {year}
            yet, so no holidays are shown for this year rather than filling it by guesswork.
            Events approved for {year} still appear below when they exist. The confirmed
            holiday list joins this page as soon as it is part of the site&apos;s verified
            events and holidays data.
          </p>
        </div>
      )}

      <div className="mt-10">
        <CalendarYear
          entries={data.entries}
          year={year}
          todayIso={todayIso}
          holidayCount={data.holidays.length}
          eventCount={data.events.length}
        />
      </div>

      <section className="mt-14">
        <h2 className="text-2xl font-bold text-white">Take this calendar with you</h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-gray-300">
          Download the year as a calendar file or a printable PDF, or embed the live calendar
          on your own website. Every copy carries the WorldCityHub name and address: the credit
          is built into the file and the widget, and cannot be taken off.
        </p>
        <div className="mt-6">
          <CalendarActions
            entries={data.entries}
            year={year}
            countryName={cfg.name}
            countrySlug={cfg.slug}
            calendarUrl={calendarUrl}
            icsUrl={`${calendarPath}/ics-${year}.ics`}
            embedUrl={embedUrl}
          />
        </div>
      </section>
    </>
  );
}
