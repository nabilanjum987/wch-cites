// ── Local prayer-time calculation (static conversion, 20 Dec 2026) ─────
// Solar-position formula (standard PrayTimes algorithm) so prayer
// times compute in the visitor's browser for the CURRENT date —
// never baked stale, no API dependency. Karachi method (Fajr/Isha
// 18°) is the site default; other methods map to their Fajr/Isha
// angles. Asr: Hanafi shadow factor 2, Shafi'i factor 1.

export interface PrayerCalcResult {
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

const METHOD_ANGLES: Record<number, { fajr: number; isha: number | string }> = {
  0: { fajr: 16, isha: 14 }, // Jafari
  1: { fajr: 18, isha: 18 }, // Karachi
  2: { fajr: 15, isha: 15 }, // ISNA
  3: { fajr: 18, isha: 17 }, // MWL
  4: { fajr: 18.5, isha: '90 min' }, // Umm al-Qura
  5: { fajr: 19.5, isha: 17.5 }, // Egypt
  7: { fajr: 17.7, isha: 14 }, // Tehran
  8: { fajr: 19.5, isha: '90 min' }, // Gulf
  9: { fajr: 18, isha: 17.5 }, // Kuwait
  10: { fajr: 18, isha: '90 min' }, // Qatar
  11: { fajr: 20, isha: 18 }, // Singapore
  12: { fajr: 12, isha: 12 }, // France
  13: { fajr: 18, isha: 17 }, // Turkey
};

const dtr = (d: number) => (d * Math.PI) / 180;
const rtd = (r: number) => (r * 180) / Math.PI;
const fixAngle = (a: number) => ((a % 360) + 360) % 360;
const fixHour = (h: number) => ((h % 24) + 24) % 24;

function julianDate(y: number, m: number, d: number): number {
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}

function sunPosition(jd: number): { declination: number; equation: number } {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * Math.sin(dtr(g)) + 0.02 * Math.sin(dtr(2 * g)));
  const e = 23.439 - 0.00000036 * D;
  const RA = fixHour(rtd(Math.atan2(Math.cos(dtr(e)) * Math.sin(dtr(L)), Math.cos(dtr(L)))) / 15);
  const declination = rtd(Math.asin(Math.sin(dtr(e)) * Math.sin(dtr(L))));
  const equation = q / 15 - RA;
  return { declination, equation };
}

function fmt(hours: number): string {
  const h = fixHour(hours + 0.5 / 60); // round to nearest minute
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/**
 * UTC offset (hours) of an IANA timezone at an instant, DST included,
 * via Intl's longOffset name ("GMT+03:00"). Batch A (22 Dec 2026):
 * the nearby/world/compare tables compute cities outside Pakistan
 * (Istanbul UTC+3, London BST, New York EDT), where estimating the
 * offset from longitude alone is an hour wrong for part of the year.
 * Falls back to 0 if the name cannot be parsed.
 */
export function utcOffsetHours(timezone: string, instant: Date = new Date()): number {
  try {
    const name = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      timeZoneName: 'longOffset',
    })
      .formatToParts(instant)
      .find((p) => p.type === 'timeZoneName')?.value;
    const m = name?.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
    if (!m) return 0;
    const sign = m[1] === '-' ? -1 : 1;
    return sign * (Number(m[2]) + Number(m[3] ?? 0) / 60);
  } catch {
    return 0;
  }
}

/**
 * Compute prayer times for a date/coordinate.
 * tzOffsetHours: UTC offset of the place (Pakistan = 5). When omitted
 * it is estimated from longitude — exact for the site's built cities
 * (all Pakistan, UTC+5, no DST).
 */
export function calculatePrayerTimes(
  date: Date,
  lat: number,
  lng: number,
  method = 1,
  madhab: 0 | 1 = 1,
  tzOffsetHours?: number,
): PrayerCalcResult {
  const tz = tzOffsetHours ?? (lng >= 60 && lng <= 78 && lat >= 23 && lat <= 37 ? 5 : Math.round(lng / 15));
  const angles = METHOD_ANGLES[method] ?? METHOD_ANGLES[1];
  const jd = julianDate(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);

  const midDay = (t: number) => fixHour(12 - sunPosition(jd + t).equation);
  const sunAngleTime = (angle: number, t: number, ccw: boolean) => {
    const { declination } = sunPosition(jd + t);
    const noon = midDay(t);
    const cosH =
      (-Math.sin(dtr(angle)) - Math.sin(dtr(declination)) * Math.sin(dtr(lat))) /
      (Math.cos(dtr(declination)) * Math.cos(dtr(lat)));
    const H = rtd(Math.acos(Math.min(1, Math.max(-1, cosH)))) / 15;
    return noon + (ccw ? -H : H);
  };
  const asrTime = (factor: number, t: number) => {
    const { declination } = sunPosition(jd + t);
    const angle = -rtd(Math.atan(1 / (factor + Math.tan(dtr(Math.abs(lat - declination))))));
    return sunAngleTime(angle, t, false);
  };

  // Initial guesses (fractions of day), one refinement pass is enough
  // at minute precision for these latitudes.
  let times = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, maghrib: 18, isha: 18 };
  for (let i = 0; i < 2; i++) {
    times = {
      fajr: sunAngleTime(angles.fajr, times.fajr / 24, true),
      sunrise: sunAngleTime(0.833, times.sunrise / 24, true),
      dhuhr: midDay(times.dhuhr / 24),
      asr: asrTime(madhab === 1 ? 2 : 1, times.asr / 24),
      sunset: sunAngleTime(0.833, times.sunset / 24, false),
      maghrib: sunAngleTime(0.833, times.maghrib / 24, false),
      isha:
        typeof angles.isha === 'string'
          ? times.maghrib + parseInt(angles.isha, 10) / 60
          : sunAngleTime(angles.isha, times.isha / 24, false),
    };
  }
  const adj = tz - lng / 15;
  const t = {
    fajr: times.fajr + adj,
    sunrise: times.sunrise + adj,
    dhuhr: times.dhuhr + adj + 1 / 60, // +1 min precaution, as Aladhan Karachi
    asr: times.asr + adj,
    sunset: times.sunset + adj,
    maghrib: times.maghrib + adj,
    isha: times.isha + adj,
  };
  const night = fixHour(t.sunrise - t.sunset);
  return {
    Fajr: fmt(t.fajr),
    Sunrise: fmt(t.sunrise),
    Dhuhr: fmt(t.dhuhr),
    Asr: fmt(t.asr),
    Sunset: fmt(t.sunset),
    Maghrib: fmt(t.maghrib),
    Isha: fmt(t.isha),
    Imsak: fmt(t.fajr - 10 / 60),
    Midnight: fmt(t.sunset + night / 2),
    Firstthird: fmt(t.sunset + night / 3),
    Lastthird: fmt(t.sunset + (2 * night) / 3),
  };
}
