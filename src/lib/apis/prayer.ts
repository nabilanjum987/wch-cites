import { calculatePrayerTimes } from '@/lib/prayer-calc';

export type CalcMethod = 0 | 1 | 2 | 3 | 4 | 5 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 99;
export type MadhabMethod = 0 | 1; // 0 = Shafi'i, 1 = Hanafi

export const CALC_METHODS: { label: string; value: CalcMethod }[] = [
  { label: 'Karachi', value: 1 },
  { label: 'Muslim World League', value: 3 },
  { label: 'Egypt', value: 5 },
  { label: 'Umm Al-Qura', value: 4 },
  { label: 'ISNA', value: 2 },
  { label: 'Tehran', value: 7 },
];

export interface PrayerTimings {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Sunset: string;
  Maghrib: string;
  Isha: string;
  Imsak: string;
  Midnight: string;
  Firstthird: string;
  Lastthird: string;
}

export interface DayData {
  timings: PrayerTimings;
  date: {
    readable: string;
    timestamp: string;
    hijri: { date: string; month: { en: string }; year: string; weekday: { en: string } };
    gregorian: { date: string; month: { en: string }; year: string; weekday: { en: string } };
  };
}

// Static conversion (20 Dec 2026): prayer times are COMPUTED locally
// (solar formula, src/lib/prayer-calc.ts) for the requested/current
// date — in the visitor's browser after load, and at build time for
// the baked SEO shell. No Aladhan dependency, never stale.
function dayData(date: Date, lat: number, lng: number, method: CalcMethod, madhab: MadhabMethod): DayData {
  const timings = calculatePrayerTimes(date, lat, lng, method, madhab);
  const hijriParts = new Intl.DateTimeFormat('en-u-ca-islamic', {
    day: 'numeric', month: 'long', year: 'numeric', weekday: 'long',
  }).formatToParts(date);
  const part = (t: string) => hijriParts.find((x) => x.type === t)?.value ?? '';
  const gregParts = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', weekday: 'long',
  }).formatToParts(date);
  const gpart = (t: string) => gregParts.find((x) => x.type === t)?.value ?? '';
  return {
    timings,
    date: {
      readable: `${gpart('day')} ${gpart('month')} ${gpart('year')}`,
      timestamp: String(Math.floor(date.getTime() / 1000)),
      hijri: {
        date: `${part('day')}-${part('month')}-${part('year')}`,
        month: { en: part('month') },
        year: part('year'),
        weekday: { en: part('weekday') },
      },
      gregorian: {
        date: `${gpart('day')}-${gpart('month')}-${gpart('year')}`,
        month: { en: gpart('month') },
        year: gpart('year'),
        weekday: { en: gpart('weekday') },
      },
    },
  };
}

export async function fetchPrayerTimes(
  lat: number,
  lng: number,
  method: CalcMethod,
  madhab: MadhabMethod,
  date?: string
): Promise<DayData | null> {
  // date is DD-MM-YYYY when supplied; default = today (visitor's date
  // in the browser, build date in the baked shell).
  let d = new Date();
  if (date) {
    const [dd, mm, yyyy] = date.split('-').map(Number);
    if (dd && mm && yyyy) d = new Date(yyyy, mm - 1, dd);
  }
  return dayData(d, lat, lng, method, madhab);
}

export async function fetchMonthlyPrayerTimes(
  lat: number,
  lng: number,
  method: CalcMethod,
  madhab: MadhabMethod,
  month: number,
  year: number
): Promise<DayData[]> {
  const days = new Date(year, month, 0).getDate();
  return Array.from({ length: days }, (_, i) =>
    dayData(new Date(year, month - 1, i + 1), lat, lng, method, madhab),
  );
}

export async function fetchWeeklyPrayerTimes(
  lat: number,
  lng: number,
  method: CalcMethod,
  madhab: MadhabMethod,
  timezone?: string
): Promise<DayData[]> {
  const results: DayData[] = [];
  // "Today" is the city's date, not the visitor's: a visitor in UTC
  // late at night is already on the next day in Pakistan.
  const start = timezone ? dateInTimezone(timezone) : new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const dateStr = d.toLocaleDateString('en-GB').replace(/\//g, '-');
    const data = await fetchPrayerTimes(lat, lng, method, madhab, dateStr);
    if (data) results.push(data);
  }
  return results;
}

export function calcTahajjud(isha: string, fajr: string): string {
  const toMins = (t: string) => {
    const [h, m] = t.replace(/\s*(AM|PM).*/i, '').split(':').map(Number);
    return h * 60 + m;
  };
  const ishaMins = toMins(isha);
  const fajrMins = toMins(fajr) + (toMins(fajr) < ishaMins ? 1440 : 0);
  const mid = Math.floor((ishaMins + fajrMins) / 2) % 1440;
  const hh = Math.floor(mid / 60).toString().padStart(2, '0');
  const mm = (mid % 60).toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

export function calcIshraq(sunrise: string): string {
  const [h, m] = sunrise.replace(/\s*(AM|PM).*/i, '').split(':').map(Number);
  const mins = h * 60 + m + 15;
  const hh = Math.floor(mins / 60) % 24;
  const mm = mins % 60;
  return `${hh.toString().padStart(2, '0')}:${mm.toString().padStart(2, '0')}`;
}

export function calcDuha(sunrise: string): string {
  const [h, m] = sunrise.replace(/\s*(AM|PM).*/i, '').split(':').map(Number);
  const mins = h * 60 + m + 45;
  const hh = Math.floor(mins / 60) % 24;
  const mm = mins % 60;
  return `${hh.toString().padStart(2, '0')}:${mm.toString().padStart(2, '0')}`;
}

export function calcWitr(isha: string): string {
  const [h, m] = isha.replace(/\s*(AM|PM).*/i, '').split(':').map(Number);
  const mins = h * 60 + m + 30;
  const hh = Math.floor(mins / 60) % 24;
  const mm = mins % 60;
  return `${hh.toString().padStart(2, '0')}:${mm.toString().padStart(2, '0')}`;
}

export function formatTime(raw: string): string {
  // Honour an explicit AM/PM in the input ("3:26 PM" stays PM);
  // bare "15:26" is treated as 24-hour.
  const match = raw.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return raw;
  let h = Number(match[1]);
  const m = Number(match[2]);
  const given = match[3]?.toUpperCase();
  if (given === 'PM' && h < 12) h += 12;
  if (given === 'AM' && h === 12) h = 0;
  const period = h >= 12 ? 'PM' : 'AM';
  const hh = h % 12 || 12;
  return `${hh}:${m.toString().padStart(2, '0')} ${period}`;
}

export function getTimeInMinutes(raw: string): number {
  const match = raw.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return 0;
  let h = Number(match[1]);
  const m = Number(match[2]);
  const period = match[3]?.toUpperCase();
  if (period === 'PM' && h < 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return h * 60 + m;
}

// ── City-timezone clock helpers ──────────────────────────────────────
// Prayer times are wall-clock times in the CITY's timezone. Every
// "now" comparison (countdown, current/next prayer, today's date)
// must therefore be read in that timezone via Intl, never from the
// visitor's browser clock: a UTC render once showed 05:18:23 until a
// Dhuhr 18 minutes away in Lahore (visual check, 20 Dec 2026).

/** Seconds since midnight in `timezone` for the given instant. */
export function secondsSinceMidnightInTimezone(timezone: string, instant: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(instant);
  const get = (type: string) => Number(parts.find((x) => x.type === type)?.value ?? 0);
  return (get('hour') % 24) * 3600 + get('minute') * 60 + get('second');
}

/** Minutes since midnight in `timezone` for the given instant. */
export function minutesSinceMidnightInTimezone(timezone: string, instant: Date = new Date()): number {
  return Math.floor(secondsSinceMidnightInTimezone(timezone, instant) / 60);
}

/**
 * A Date whose local calendar fields (getFullYear/getMonth/getDate)
 * equal the current calendar date in `timezone`. For date-only use
 * (which day's timetable to compute), never as an instant.
 */
export function dateInTimezone(timezone: string, instant: Date = new Date()): Date {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(instant);
  const get = (type: string) => Number(parts.find((x) => x.type === type)?.value ?? 0);
  return new Date(get('year'), get('month') - 1, get('day'));
}

/** DD-MM-YYYY for the current date in `timezone` (fetchPrayerTimes form). */
export function dateStringInTimezone(timezone: string, instant: Date = new Date()): string {
  const d = dateInTimezone(timezone, instant);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}-${mm}-${d.getFullYear()}`;
}
