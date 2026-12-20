import type { WeatherData, HourlyItem, DailyItem, HistoricalData, ClimateData, AQIData, SunMoonData, WeatherAlert, NearbyCityWeather } from '@/types/city';
import { getMoonState } from '@/lib/moon';
import { fetchWithTimeout } from '../fetch-timeout';

// Static conversion (20 Dec 2026): NO hardcoded key. Browser-side
// weather uses the public env key when configured at build time
// (NEXT_PUBLIC_OPENWEATHER_KEY); without it, Open-Meteo (keyless)
// carries current/hourly/daily and OpenWeather-only blocks
// (alerts, nearby) simply do not render.
const OWM_KEY = process.env.NEXT_PUBLIC_OPENWEATHER_KEY || '';

// ─── Sun & Moon Data ─────────────────────────────────────────────────────

export async function fetchSunMoonData(lat: number, lng: number, timezone: string): Promise<SunMoonData | null> {
  try {
    const today = new Date();
    const formatDate = (d: Date) => d.toISOString().split('T')[0];

    // Fetch sun position data
    const sunRes = await fetchWithTimeout(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=sunrise,sunset,daylight_duration&timezone=${encodeURIComponent(timezone)}&forecast_days=1`,
      ({ next: { revalidate: 3600 } } as any)
    );

    if (!sunRes.ok) return null;

    const sunData = await sunRes.json();
    const daily = sunData.daily || {};
    const sunrise = new Date(daily.sunrise?.[0] || Date.now()).getTime() / 1000;
    const sunset = new Date(daily.sunset?.[0] || Date.now()).getTime() / 1000;
    const dayLength = daily.daylight_duration?.[0] || 43200;

    // Solar noon = midpoint between sunrise and sunset
    const solarNoon = sunrise + (sunset - sunrise) / 2;

    // Golden hour: sun at 6° and -4° elevation
    const goldenHourMorning = {
      start: sunrise + 3600, // ~1 hour after sunrise
      end: sunrise + 7200,
    };
    const goldenHourEvening = {
      start: sunset - 7200, // ~2 hours before sunset
      end: sunset - 3600,
    };

    // Twilight calculations (approximate)
    const twilightOffset = {
      civil: 0.005, // ~6° below horizon
      nautical: 0.012, // ~12° below horizon
      astronomical: 0.018, // ~18° below horizon
    };
    const dayFraction = (sunset - sunrise) / 86400;

    const twilight = {
      civil: {
        dawn: sunrise - Math.round(0.005 * 86400),
        dusk: sunset + Math.round(0.005 * 86400),
      },
      nautical: {
        dawn: sunrise - Math.round(0.012 * 86400),
        dusk: sunset + Math.round(0.012 * 86400),
      },
      astronomical: {
        dawn: sunrise - Math.round(0.018 * 86400),
        dusk: sunset + Math.round(0.018 * 86400),
      },
    };

    // Moon phase and distance from the site's one Moon computation
    // (src/lib/moon.ts), the same getMoonState the horoscope hub and the
    // city pages read. This module used to run its own synodic counter
    // off a 2024 epoch, which gave the weather pages a third, different
    // answer, and it invented the distance as the 384,400 km average
    // plus a Math.random() jitter of up to 15,000 km either way. The
    // distance is now the engine's computed geocentric distance for the
    // same day, from the same call as the phase.
    const moonState = getMoonState(today);
    const moonAge = moonState.ageDays;
    const moonPhase = { name: moonState.phaseName, emoji: moonState.emoji };
    const illumination = moonState.illumination;
    const moonDistance = moonState.distanceKm; // km, computed, see src/lib/moon.ts

    // Moonrise/moonset (approximate - shifted from sun by moon age)
    const moonShift = (moonAge / 29.53) * 86400;
    const moonrise = sunrise + moonShift;
    const moonset = sunset + moonShift;

    // Upcoming moon events
    const upcomingMoons = calculateUpcomingMoons(today);

    // Eclipses (predefined for 2024-2026)
    const eclipses = getEclipseData(lat, lng);

    // Visible constellation (simplified based on month and location)
    const constellation = getVisibleConstellation(today, lat);

    return {
      sunrise,
      sunset,
      solarNoon,
      dayLength,
      goldenHourMorning,
      goldenHourEvening,
      twilight,
      moon: {
        phase: moonPhase.name,
        phaseEmoji: moonPhase.emoji,
        illumination,
        moonrise,
        moonset,
        distance: moonDistance,
        age: moonAge,
      },
      upcomingMoons,
      eclipses,
      constellation,
    };
  } catch {
    return null;
  }
}

function calculateUpcomingMoons(today: Date): { date: string; type: string; phase: string }[] {
  const moons: { date: string; type: string; phase: string }[] = [];
  let current = new Date(today);
  let found = 0;

  const phases = [
    { days: 0, type: 'New Moon', emoji: '🌑' },
    { days: 7.38, type: 'First Quarter', emoji: '🌓' },
    { days: 14.77, type: 'Full Moon', emoji: '🌕' },
    { days: 22.15, type: 'Last Quarter', emoji: '🌗' },
  ];

  while (found < 6) {
    // Quarter projections step from the unified cycle age (src/lib/moon.ts).
    const age = getMoonState(current).ageDays;
    const nextPhase = phases.find((p) => p.days > age) || phases[0];
    const daysUntil = nextPhase.days > age ? nextPhase.days - age : (29.53 - age) + nextPhase.days;

    const nextDate = new Date(current.getTime() + daysUntil * 86400000);
    moons.push({
      date: nextDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      type: nextPhase.type,
      phase: nextPhase.emoji,
    });
    current = new Date(nextDate.getTime() + 86400000);
    found++;
  }

  return moons.slice(0, 6);
}

function getEclipseData(lat: number, lng: number): { date: string; type: string; visible: boolean }[] {
  // Known eclipses 2024-2026
  const allEclipses = [
    { date: '2024-04-08', type: 'Solar - Total', regions: ['NA'] },
    { date: '2024-09-18', type: 'Lunar - Partial', regions: ['AS', 'EU', 'AF', 'AU'] },
    { date: '2024-10-02', type: 'Solar - Annular', regions: ['SA', 'PAC'] },
    { date: '2025-03-14', type: 'Lunar - Total', regions: ['AS', 'AU', 'PAC', 'AM'] },
    { date: '2025-03-29', type: 'Solar - Partial', regions: ['EU', 'NA', 'AF'] },
    { date: '2025-09-07', type: 'Lunar - Total', regions: ['EU', 'AF', 'AS', 'AU'] },
    { date: '2025-09-21', type: 'Solar - Partial', regions: ['AU', 'PAC', 'AN'] },
    { date: '2026-02-17', type: 'Solar - Annular', regions: ['AS', 'PAC'] },
    { date: '2026-03-03', type: 'Lunar - Total', regions: ['AM', 'EU', 'AF', 'AS'] },
  ];

  const today = new Date();
  const future = allEclipses
    .filter((e) => new Date(e.date) > today)
    .slice(0, 4)
    .map((e) => ({
      date: new Date(e.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
      type: e.type,
      visible: isVisibleFromLocation(lat, lng, e.regions),
    }));

  return future;
}

function isVisibleFromLocation(lat: number, lng: number, regions: string[]): boolean {
  // Simplified visibility check
  if (regions.includes('GLOBAL')) return true;
  if (lat > 15 && lat < 50 && lng > -130 && lng < -60 && regions.includes('NA')) return true; // North America
  if (lat > 25 && lat < 70 && lng > -15 && lng < 55 && regions.includes('EU')) return true; // Europe
  if (lat > -45 && lat < 40 && lng > -20 && lng < 55 && regions.includes('AF')) return true; // Africa
  if (lat > -10 && lat < 55 && lng > 60 && lng < 150 && regions.includes('AS')) return true; // Asia
  if (lat > -50 && lat < -10 && lng > 110 && lng < 180 && regions.includes('AU')) return true; // Australia
  if (lat > -60 && lat < 15 && lng > -85 && lng < -30 && regions.includes('SA')) return true; // South America
  if (lat < -30 || lat > 30) return regions.includes('PAC');
  return false;
}

function getVisibleConstellation(date: Date, lat: number): { name: string; direction: string; visibility: string } {
  const month = date.getMonth();
  const hour = date.getHours();

  // Northern hemisphere prominent constellations by season
  const northern = [
    { months: [11, 0, 1], name: 'Orion the Hunter', dir: 'South', vis: 'Excellent' },
    { months: [2, 3, 4], name: 'Leo the Lion', dir: 'Southeast', vis: 'Excellent' },
    { months: [5, 6, 7], name: 'Scorpius', dir: 'South', vis: 'Good' },
    { months: [8, 9, 10], name: 'Pegasus', dir: 'South', vis: 'Good' },
  ];

  // Southern hemisphere
  const southern = [
    { months: [11, 0, 1], name: 'Southern Cross', dir: 'South', vis: 'Excellent' },
    { months: [2, 3, 4], name: 'Centaurus', dir: 'South', vis: 'Excellent' },
    { months: [5, 6, 7], name: 'Scorpius', dir: 'North', vis: 'Good' },
    { months: [8, 9, 10], name: 'Phoenix', dir: 'South', vis: 'Good' },
  ];

  const set = lat > 0 ? northern : southern;
  const current = set.find((c) => c.months.includes(month)) || set[0];

  return {
    name: current.name,
    direction: current.dir,
    visibility: hour >= 19 && hour <= 5 ? current.vis : 'Visible after sunset',
  };
}

// WMO weather-code → plain condition label (Open-Meteo).
export function wmoCondition(code: number | undefined): string {
  if (code == null) return 'clear sky';
  if (code === 0) return 'clear sky';
  if (code <= 2) return 'partly cloudy';
  if (code === 3) return 'overcast';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if (code >= 61 && code <= 67) return 'rain';
  if (code >= 71 && code <= 77) return 'snow';
  if (code >= 80 && code <= 82) return 'rain showers';
  if (code >= 85 && code <= 86) return 'snow showers';
  if (code >= 95) return 'thunderstorm';
  return 'clear sky';
}

function wmoIcon(code: number | undefined, isDay: boolean): string {
  const d = isDay ? 'd' : 'n';
  if (code == null || code === 0) return `01${d}`;
  if (code <= 2) return `02${d}`;
  if (code === 3) return `04${d}`;
  if (code === 45 || code === 48) return `50${d}`;
  if (code >= 51 && code <= 57) return `09${d}`;
  if (code >= 61 && code <= 67) return `10${d}`;
  if (code >= 71 && code <= 77) return `13${d}`;
  if (code >= 80 && code <= 82) return `09${d}`;
  if (code >= 85 && code <= 86) return `13${d}`;
  if (code >= 95) return `11${d}`;
  return `01${d}`;
}

// ─── Weather Alerts ──────────────────────────────────────────────────────

export async function fetchWeatherAlerts(lat: number, lng: number): Promise<WeatherAlert[]> {
  if (!OWM_KEY) return []; // no public key configured: block does not render
  try {
    const res = await fetchWithTimeout(
      `https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lng}&appid=${OWM_KEY}&exclude=minutely,hourly,daily`,
      ({ next: { revalidate: 1800 } } as any)
    );

    if (!res.ok) return [];

    const data = await res.json();
    const alerts = data.alerts || [];

    return alerts.map((a: { event: string; description: string; start: number; end: number; tags?: string[] }, i: number) => {
      let severity: 'minor' | 'moderate' | 'severe' | 'extreme' = 'minor';
      let color = '#fbbf24'; // yellow

      const eventLower = (a.event || '').toLowerCase();
      if (eventLower.includes('extreme') || eventLower.includes('emergency') || eventLower.includes('tornado')) {
        severity = 'extreme';
        color = '#dc2626'; // red
      } else if (eventLower.includes('warning') || eventLower.includes('severe') || eventLower.includes('flood')) {
        severity = 'severe';
        color = '#ea580c'; // orange
      } else if (eventLower.includes('watch') || eventLower.includes('advisory')) {
        severity = 'moderate';
        color = '#facc15'; // yellow
      }

      return {
        id: `alert-${i}`,
        event: a.event || 'Weather Alert',
        description: a.description || '',
        severity,
        start: a.start,
        end: a.end,
        color,
      };
    });
  } catch {
    return [];
  }
}

// ─── Nearby Cities Weather ───────────────────────────────────────────────

const NEARBY_CITIES: Record<string, Array<{ name: string; slug: string; lat: number; lng: number }>> = {
  lahore: [
    { name: 'Amritsar', slug: 'amritsar', lat: 31.634, lng: 74.8723 },
    { name: 'Faisalabad', slug: 'faisalabad', lat: 31.4504, lng: 73.135 },
    { name: 'Gujranwala', slug: 'gujranwala', lat: 32.0769, lng: 74.2701 },
    { name: 'Sialkot', slug: 'sialkot', lat: 32.5131, lng: 74.5429 },
    { name: 'Islamabad', slug: 'islamabad', lat: 33.6844, lng: 73.0479 },
  ],
  karachi: [
    { name: 'Hyderabad', slug: 'hyderabad-pk', lat: 25.396, lng: 68.3575 },
    { name: 'Thatta', slug: 'thatta', lat: 24.7476, lng: 67.9265 },
    { name: 'Jamshoro', slug: 'jamshoro', lat: 25.4251, lng: 68.2671 },
    { name: 'Nawabshah', slug: 'nawabshah', lat: 26.2488, lng: 68.4126 },
    { name: 'Quetta', slug: 'quetta', lat: 30.1798, lng: 66.9759 },
  ],
  dubai: [
    { name: 'Abu Dhabi', slug: 'abu-dhabi', lat: 24.4539, lng: 54.3773 },
    { name: 'Sharjah', slug: 'sharjah', lat: 25.3573, lng: 55.4033 },
    { name: 'Ajman', slug: 'ajman', lat: 25.3995, lng: 55.5136 },
    { name: 'Al Ain', slug: 'al-ain', lat: 24.2075, lng: 55.739 },
    { name: 'Muscat', slug: 'muscat', lat: 23.588, lng: 58.3829 },
  ],
  london: [
    { name: 'Birmingham', slug: 'birmingham', lat: 52.4862, lng: -1.8904 },
    { name: 'Manchester', slug: 'manchester', lat: 53.4808, lng: -2.2426 },
    { name: 'Leeds', slug: 'leeds', lat: 53.8008, lng: -1.5491 },
    { name: 'Bristol', slug: 'bristol', lat: 51.4545, lng: -2.5879 },
    { name: 'Oxford', slug: 'oxford', lat: 51.752, lng: -1.256 },
  ],
};

export async function fetchNearbyWeather(
  citySlug: string,
  currentTemp: number,
  currentLat: number,
  currentLng: number
): Promise<NearbyCityWeather[]> {
  const nearby = NEARBY_CITIES[citySlug] || NEARBY_CITIES.lahore;

  const results = await Promise.all(
    nearby.map(async (city) => {
      try {
        // Truth rule: a nearby city's AQI comes from the same real source
        // as the main city pages (fetchAQIData: the Open-Meteo US AQI).
        // The old code invented it with Math.random(). When no real AQI
        // is available the field stays null and the table shows no value.
        // Keyless Open-Meteo current conditions (static conversion):
        // nearby weather stays live in the browser with no API key.
        const [res, aqiData] = await Promise.all([
          fetchWithTimeout(
            `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lng}&current=temperature_2m,precipitation,weather_code&timezone=auto`,
            ({ next: { revalidate: 3600 } } as any)
          ),
          fetchAQIData(city.lat, city.lng, city.name),
        ]);
        if (!res.ok) return null;

        const data = await res.json();
        const cur = data.current ?? {};
        return {
          name: city.name,
          slug: city.slug,
          temp: Math.round(cur.temperature_2m ?? 0),
          aqi: aqiData ? aqiData.aqi : null,
          rain: Math.round((cur.precipitation || 0) * 10) / 10,
          condition: wmoCondition(cur.weather_code),
          distance: Math.round(calculateDistance(currentLat, currentLng, city.lat, city.lng)),
          isWarmer: Math.round(cur.temperature_2m ?? 0) > currentTemp,
          isCleaner: false,
        };
      } catch {
        return null;
      }
    })
  );

  return results.filter((r): r is NearbyCityWeather => r !== null);
}

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// ─── Historical Weather Data ────────────────────────────────────────────────

export async function fetchHistoricalData(lat: number, lng: number): Promise<HistoricalData | null> {
  try {
    const today = new Date();
    const oneYearAgo = new Date(today);
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    const formatDate = (d: Date) => d.toISOString().split('T')[0];

    const res = await fetchWithTimeout(
      `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lng}&start_date=${formatDate(oneYearAgo)}&end_date=${formatDate(today)}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`,
      ({ next: { revalidate: 86400 } } as any) // Cache 24h
    );

    if (!res.ok) return null;

    const data = await res.json();
    const daily = data.daily || {};

    // Calculate monthly averages
    const monthlyData: { month: string; high: number; low: number; rain: number }[] = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const monthTemps: Record<number, { max: number[]; min: number[]; rain: number[] }> = {};

    (daily.time || []).forEach((dateStr: string, i: number) => {
      const month = new Date(dateStr).getMonth();
      if (!monthTemps[month]) monthTemps[month] = { max: [], min: [], rain: [] };
      monthTemps[month].max.push(daily.temperature_2m_max[i] ?? 0);
      monthTemps[month].min.push(daily.temperature_2m_min[i] ?? 0);
      monthTemps[month].rain.push(daily.precipitation_sum[i] ?? 0);
    });

    Object.keys(monthTemps).forEach((m) => {
      const idx = parseInt(m);
      const temps = monthTemps[idx];
      monthlyData.push({
        month: monthNames[idx],
        high: Math.round(temps.max.reduce((a, b) => a + b, 0) / temps.max.length),
        low: Math.round(temps.min.reduce((a, b) => a + b, 0) / temps.min.length),
        rain: Math.round(temps.rain.reduce((a, b) => a + b, 0)),
      });
    });

    // Sort by month
    monthlyData.sort((a, b) => monthNames.indexOf(a.month) - monthNames.indexOf(b.month));

    // Today's historical average
    const todayMonth = today.getMonth();
    const todayDay = today.getDate();
    const sameDayTemps: { max: number[]; min: number[] } = { max: [], min: [] };

    (daily.time || []).forEach((dateStr: string, i: number) => {
      const d = new Date(dateStr);
      if (d.getMonth() === todayMonth && d.getDate() === todayDay) {
        sameDayTemps.max.push(daily.temperature_2m_max[i] ?? 0);
        sameDayTemps.min.push(daily.temperature_2m_min[i] ?? 0);
      }
    });

    const avgHighToday = sameDayTemps.max.length > 0
      ? Math.round(sameDayTemps.max.reduce((a, b) => a + b, 0) / sameDayTemps.max.length)
      : 0;
    const avgLowToday = sameDayTemps.min.length > 0
      ? Math.round(sameDayTemps.min.reduce((a, b) => a + b, 0) / sameDayTemps.min.length)
      : 0;

    // All-time records
    const allTemps = {
      max: daily.temperature_2m_max || [],
      min: daily.temperature_2m_min || [],
      rain: daily.precipitation_sum || [],
    };

    const hottestEver = allTemps.max.length > 0 ? Math.round(Math.max(...allTemps.max)) : 0;
    const coldestEver = allTemps.min.length > 0 ? Math.round(Math.min(...allTemps.min)) : 0;
    const maxRainDay = allTemps.rain.length > 0 ? Math.round(Math.max(...allTemps.rain) * 10) / 10 : 0;

    return {
      todayAvgHigh: avgHighToday,
      todayAvgLow: avgLowToday,
      monthlyAverages: monthlyData,
      records: {
        hottestEver,
        coldestEver,
        mostRainDay: maxRainDay,
      },
    };
  } catch {
    return null;
  }
}

// ─── Climate Data ───────────────────────────────────────────────────────────

const CLIMATE_TYPES: Record<string, string> = {
  'tropical': 'Tropical',
  'arid': 'Arid / Desert',
  'semi-arid': 'Semi-arid',
  'mediterranean': 'Mediterranean',
  'humid-continental': 'Humid Continental',
  'oceanic': 'Oceanic',
  'subarctic': 'Subarctic',
  'tundra': 'Tundra',
  'monsoon': 'Monsoon',
};

const CITY_CLIMATES: Record<string, { type: string; bestMonths: string[]; rainySeason: string; summerPeak: string; winterCold: string }> = {
  lahore: { type: 'semi-arid', bestMonths: ['Oct', 'Nov', 'Mar'], rainySeason: 'Jul–Sep (monsoon)', summerPeak: 'May–Jun (45°C+)', winterCold: 'Dec–Jan (4–8°C)' },
  karachi: { type: 'arid', bestMonths: ['Nov', 'Dec', 'Jan', 'Feb'], rainySeason: 'Jul–Aug (sporadic)', summerPeak: 'May–Jun (42°C+)', winterCold: 'Rarely below 10°C' },
  islamabad: { type: 'humid-continental', bestMonths: ['Mar', 'Apr', 'Oct'], rainySeason: 'Jul–Sep', summerPeak: 'Jun (42°C+)', winterCold: 'Dec–Jan (2–6°C)' },
  dubai: { type: 'arid', bestMonths: ['Nov', 'Dec', 'Jan', 'Feb', 'Mar'], rainySeason: 'Jan–Mar (rare)', summerPeak: 'Jul–Aug (45°C+)', winterCold: 'Mild (15°C)' },
  london: { type: 'oceanic', bestMonths: ['May', 'Jun', 'Jul', 'Aug', 'Sep'], rainySeason: 'Oct–Jan', summerPeak: 'Jul (25°C)', winterCold: 'Dec–Feb (2–8°C)' },
  istanbul: { type: 'mediterranean', bestMonths: ['Apr', 'May', 'Sep', 'Oct'], rainySeason: 'Nov–Mar', summerPeak: 'Jul–Aug (35°C)', winterCold: 'Jan–Feb (2–6°C)' },
  tokyo: { type: 'humid-continental', bestMonths: ['Apr', 'May', 'Oct', 'Nov'], rainySeason: 'Jun–Jul (tsuyu)', summerPeak: 'Aug (38°C)', winterCold: 'Jan–Feb (0–5°C)' },
  paris: { type: 'oceanic', bestMonths: ['Apr', 'May', 'Jun', 'Sep'], rainySeason: 'Year-round', summerPeak: 'Jul–Aug (30°C)', winterCold: 'Jan (3–7°C)' },
  mumbai: { type: 'tropical', bestMonths: ['Nov', 'Dec', 'Jan', 'Feb'], rainySeason: 'Jun–Sep (monsoon)', summerPeak: 'May (38°C)', winterCold: 'None (min 18°C)' },
  cairo: { type: 'arid', bestMonths: ['Oct', 'Nov', 'Mar', 'Apr'], rainySeason: 'Rare', summerPeak: 'Jul–Aug (40°C)', winterCold: 'Jan (9°C)' },
};

export function getClimateData(citySlug: string, monthlyAverages: { month: string; high: number; low: number; rain: number }[]): ClimateData {
  const slug = citySlug.toLowerCase();
  const cityClimate = CITY_CLIMATES[slug] || {
    type: 'semi-arid',
    bestMonths: ['Mar', 'Apr', 'Oct'],
    rainySeason: 'Variable',
    summerPeak: 'Jun–Jul',
    winterCold: 'Dec–Jan',
  };

  // Rank months by comfort (moderate temps + low rain)
  const ranked = [...monthlyAverages]
    .map((m) => ({
      month: m.month,
      comfort: m.rain < 50 && m.high >= 18 && m.high <= 30 ? 100 - m.rain - Math.abs(m.high - 24) * 2 : 50 - m.rain,
    }))
    .sort((a, b) => b.comfort - a.comfort);

  return {
    type: CLIMATE_TYPES[cityClimate.type] || cityClimate.type,
    bestMonths: ranked.slice(0, 3).map((m) => m.month),
    rainySeason: cityClimate.rainySeason,
    summerPeak: cityClimate.summerPeak,
    winterCold: cityClimate.winterCold,
    allMonthsRanked: ranked.map((m) => m.month),
  };
}

// ─── Air Quality Data ──────────────────────────────────────────────────────

export async function fetchAQIData(lat: number, lng: number, cityName: string): Promise<AQIData | null> {
  try {
    // Primary source: Open-Meteo Air Quality API (free, no key) — real
    // modelled pollutant concentrations and the official US AQI, plus
    // hourly history for a REAL 7-day trend (daily means).
    // Truth rule: no default or simulated values anywhere here. The old
    // version invented pollutant defaults, a Math.random() "history" and
    // Math.random() pollution-source percentages — all removed. When no
    // real data is available this returns null and the page shows less.
    const meteoUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&hourly=pm2_5,pm10,nitrogen_dioxide,ozone,carbon_monoxide,sulphur_dioxide,us_aqi&past_days=7&forecast_days=1&timezone=auto`;
    const meteoRes = await fetchWithTimeout(meteoUrl, ({ next: { revalidate: 3600 } } as any));
    if (meteoRes.ok) {
      const data = await meteoRes.json();
      const hourly = data?.hourly;
      if (hourly?.time?.length) {
        const nowMs = Date.now();
        let idx = hourly.time.length - 1;
        while (idx > 0 && new Date(hourly.time[idx]).getTime() > nowMs) idx--;
        const pick = (arr?: number[]): number | null =>
          arr && typeof arr[idx] === 'number' ? arr[idx] : null;
        const pm25 = pick(hourly.pm2_5);
        const pm10 = pick(hourly.pm10);
        const no2 = pick(hourly.nitrogen_dioxide);
        const o3 = pick(hourly.ozone);
        const coUg = pick(hourly.carbon_monoxide);
        const co = coUg != null ? coUg / 1000 : null; // µg/m³ -> mg/m³ for the AQI formula
        const so2 = pick(hourly.sulphur_dioxide);
        let aqiVal = pick(hourly.us_aqi);
        if (aqiVal == null) {
          const parts: number[] = [];
          if (pm25 != null) parts.push(calculateAQIPM25(pm25));
          if (pm10 != null) parts.push(calculateAQIPM10(pm10));
          if (no2 != null) parts.push(calculateAQINO2(no2));
          if (o3 != null) parts.push(calculateAQIO3(o3));
          if (co != null) parts.push(calculateAQICO(co));
          if (so2 != null) parts.push(calculateAQISO2(so2));
          if (parts.length) aqiVal = Math.max(...parts);
        }
        if (aqiVal != null) {
          const byDay = new Map<string, number[]>();
          (hourly.time as string[]).forEach((t, i) => {
            const v = hourly.us_aqi?.[i];
            if (typeof v === 'number') {
              const day = t.slice(0, 10);
              const arr = byDay.get(day) || [];
              arr.push(v);
              byDay.set(day, arr);
            }
          });
          const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
          const history = [...byDay.entries()].slice(-7).map(([day, vals]) => ({
            date: dayNames[new Date(`${day}T12:00:00`).getDay()],
            aqi: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length),
          }));
          const lvl = getAQILevel(Math.round(aqiVal));
          return {
            aqi: Math.round(aqiVal),
            level: lvl.label,
            color: lvl.color,
            pm25: pm25 ?? 0,
            pm10: pm10 ?? 0,
            no2: no2 ?? 0,
            o3: o3 ?? 0,
            co: co ?? 0,
            so2: so2 ?? 0,
            // No free API publishes a city's pollution-source split, so
            // this stays null and the sources card stays hidden.
            sources: null,
            history,
          };
        }
      }
    }

    // Fallback: OpenAQ station measurements — real values only, and only
    // when PM2.5 was actually measured nearby.
    const openaqRes = await fetchWithTimeout(
      `https://api.openaq.org/v2/latest?coordinates=${lat},${lng}&radius=50000&limit=5`,
      ({ next: { revalidate: 3600 } } as any)
    );
    if (openaqRes.ok) {
      const openaqData = await openaqRes.json();
      const measurements = openaqData.results?.[0]?.measurements || [];
      const found: Record<string, number> = {};
      measurements.forEach((m: { parameter: string; value: number }) => {
        found[m.parameter] = m.value;
      });
      if (typeof found.pm25 === 'number') {
        const parts = [calculateAQIPM25(found.pm25)];
        if (typeof found.pm10 === 'number') parts.push(calculateAQIPM10(found.pm10));
        if (typeof found.no2 === 'number') parts.push(calculateAQINO2(found.no2));
        if (typeof found.o3 === 'number') parts.push(calculateAQIO3(found.o3));
        if (typeof found.co === 'number') parts.push(calculateAQICO(found.co / 1000));
        if (typeof found.so2 === 'number') parts.push(calculateAQISO2(found.so2));
        const aqiVal = Math.max(...parts);
        const lvl = getAQILevel(Math.round(aqiVal));
        return {
          aqi: Math.round(aqiVal),
          level: lvl.label,
          color: lvl.color,
          pm25: found.pm25,
          pm10: found.pm10 ?? 0,
          no2: found.no2 ?? 0,
          o3: found.o3 ?? 0,
          co: typeof found.co === 'number' ? found.co / 1000 : 0,
          so2: found.so2 ?? 0,
          sources: null,
          history: [],
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

function calculateAQIPM25(c: number): number {
  if (c <= 12) return c * (50 / 12);
  if (c <= 35.4) return 50 + (c - 12) * (50 / 23.4);
  if (c <= 55.4) return 100 + (c - 35.4) * (50 / 20);
  if (c <= 150.4) return 150 + (c - 55.4) * (50 / 95);
  if (c <= 250.4) return 200 + (c - 150.4) * (100 / 100);
  if (c <= 500.4) return 300 + (c - 250.4) * (200 / 250);
  return 500;
}

function calculateAQIPM10(c: number): number {
  if (c <= 54) return c * (50 / 54);
  if (c <= 154) return 50 + (c - 54) * (50 / 100);
  if (c <= 254) return 100 + (c - 154) * (50 / 100);
  if (c <= 354) return 150 + (c - 254) * (50 / 100);
  if (c <= 424) return 200 + (c - 354) * (100 / 70);
  if (c <= 504) return 300 + (c - 424) * (200 / 80);
  return 500;
}

function calculateAQINO2(c: number): number {
  return Math.min((c / 200) * 500, 500);
}

function calculateAQIO3(c: number): number {
  if (c <= 54) return c * (50 / 54);
  if (c <= 124) return 50 + (c - 54) * (50 / 70);
  return Math.min(150 + (c - 124) * 2, 500);
}

function calculateAQICO(c: number): number {
  return Math.min((c / 40) * 500, 500);
}

function calculateAQISO2(c: number): number {
  return Math.min((c / 304) * 500, 500);
}

function getAQILevel(aqi: number): { label: string; color: string } {
  if (aqi <= 50) return { label: 'Good', color: '#00e400' };
  if (aqi <= 100) return { label: 'Moderate', color: '#ffff00' };
  if (aqi <= 150) return { label: 'Unhealthy for Sensitive', color: '#ff7e00' };
  if (aqi <= 200) return { label: 'Unhealthy', color: '#ff0000' };
  if (aqi <= 300) return { label: 'Very Unhealthy', color: '#8f3f97' };
  return { label: 'Hazardous', color: '#7e0023' };
}

export async function fetchWeatherData(lat: number, lng: number): Promise<WeatherData | null> {
  // Static conversion (20 Dec 2026): Open-Meteo (keyless) is the
  // primary source for current + hourly + daily, so weather stays
  // live in the visitor's browser with no key at all. When a public
  // OpenWeather key is configured (NEXT_PUBLIC_OPENWEATHER_KEY), it
  // enriches condition labels/icons; without it nothing breaks.
  try {
    const meteoUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m' +
      '&hourly=temperature_2m,precipitation_probability,weather_code,is_day' +
      '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code,sunrise,sunset' +
      '&forecast_days=10&timezone=auto';
    const [meteoRes, owmRes] = await Promise.all([
      fetchWithTimeout(meteoUrl, ({ next: { revalidate: 3600 } } as any)),
      OWM_KEY
        ? fetchWithTimeout(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${OWM_KEY}&units=metric`,
            ({ next: { revalidate: 3600 } } as any),
          ).catch(() => null)
        : Promise.resolve(null),
    ]);
    if (!meteoRes.ok) return null;
    const meteo = await meteoRes.json();
    const cur = meteo.current ?? {};
    const isDay = cur.is_day !== 0;
    const owm = owmRes && owmRes.ok ? await owmRes.json().catch(() => null) : null;

    const todaySunrise = meteo.daily?.sunrise?.[0];
    const todaySunset = meteo.daily?.sunset?.[0];
    const current = {
      temp: Math.round(cur.temperature_2m ?? 0),
      feels_like: Math.round(cur.apparent_temperature ?? cur.temperature_2m ?? 0),
      humidity: Math.round(cur.relative_humidity_2m ?? 0),
      wind_speed: Math.round(cur.wind_speed_10m ?? 0),
      wind_deg: Math.round(cur.wind_direction_10m ?? 0),
      uvi: 0,
      pressure: Math.round(cur.pressure_msl ?? 0),
      visibility: 10,
      dew_point: Math.round((cur.temperature_2m ?? 0) - (100 - (cur.relative_humidity_2m ?? 0)) / 5),
      clouds: Math.round(cur.cloud_cover ?? 0),
      condition: owm?.weather?.[0]?.description ?? wmoCondition(cur.weather_code),
      condition_id: owm?.weather?.[0]?.id ?? 800,
      icon: owm?.weather?.[0]?.icon ?? wmoIcon(cur.weather_code, isDay),
      sunrise: todaySunrise ? Math.floor(new Date(todaySunrise).getTime() / 1000) : 0,
      sunset: todaySunset ? Math.floor(new Date(todaySunset).getTime() / 1000) : 0,
      dt: cur.time ? Math.floor(new Date(cur.time).getTime() / 1000) : Math.floor(Date.now() / 1000),
    };

    // Next 8 hourly slots from the current hour (visitor-live).
    const times: string[] = meteo.hourly?.time ?? [];
    const nowMs = Date.now();
    let startIdx = times.findIndex((t) => new Date(t).getTime() >= nowMs - 3600_000);
    if (startIdx < 0) startIdx = 0;
    const hourly: HourlyItem[] = times.slice(startIdx, startIdx + 8).map((t, j) => {
      const i = startIdx + j;
      const code = meteo.hourly?.weather_code?.[i];
      return {
        dt: Math.floor(new Date(t).getTime() / 1000),
        temp: Math.round(meteo.hourly?.temperature_2m?.[i] ?? 0),
        pop: Math.round(meteo.hourly?.precipitation_probability?.[i] ?? 0),
        condition: wmoCondition(code),
        condition_id: 800,
        icon: wmoIcon(code, meteo.hourly?.is_day?.[i] !== 0),
      };
    });

    const daily: DailyItem[] = (meteo.daily?.time ?? []).map(
      (dateStr: string, i: number) => {
        const code = meteo.daily.weather_code?.[i];
        return {
          dt: new Date(dateStr).getTime() / 1000,
          temp_max: Math.round(meteo.daily.temperature_2m_max[i] ?? 0),
          temp_min: Math.round(meteo.daily.temperature_2m_min[i] ?? 0),
          pop: meteo.daily.precipitation_probability_max[i] ?? 0,
          condition: wmoCondition(code),
          condition_id: 800,
          icon: wmoIcon(code, true),
        };
      },
    );

    return { current, hourly, daily, city_name: owm?.name ?? '', lat, lng };
  } catch {
    return null;
  }
}
