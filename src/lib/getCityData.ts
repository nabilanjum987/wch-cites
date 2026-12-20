import { City } from '@/types/city';
import { SNAPSHOT } from './snapshot';
import { countrySlugToIso2 } from './apis/worldbank';
import { CENSUS_2023_POPULATION, censusPopulationFor } from './census2023';

// Fallback mock data for development
const MOCK_CITIES: Record<string, City> = {
  'pakistan/punjab/lahore': {
    name: 'Lahore',
    city_slug: 'lahore',
    country: 'Pakistan',
    country_code: 'PK',
    country_slug: 'pakistan',
    province: 'Punjab',
    province_slug: 'punjab',
    lat: 31.5204,
    lng: 74.3587,
    population: CENSUS_2023_POPULATION['pakistan/punjab/lahore'],
    timezone: 'Asia/Karachi',
    major_religion: 'Islam',
    religion_percent: 96,
    primary_color: '#01411C',
    secondary_color: '#FFFFFF',
    famous_for: 'Mughal architecture, food, culture',
    famous_products: 'Chikan embroidery, Leather goods',
    emergency_police: '15',
    emergency_ambulance: '1122',
    emergency_fire: '16',
    region: 'South Asia',
    is_active: true,
  },
  'pakistan/sindh/karachi': {
    name: 'Karachi',
    city_slug: 'karachi',
    country: 'Pakistan',
    country_code: 'PK',
    country_slug: 'pakistan',
    province: 'Sindh',
    province_slug: 'sindh',
    lat: 24.8607,
    lng: 67.0011,
    population: CENSUS_2023_POPULATION['pakistan/sindh/karachi'],
    timezone: 'Asia/Karachi',
    major_religion: 'Islam',
    religion_percent: 95,
    primary_color: '#01411C',
    secondary_color: '#FFFFFF',
    famous_for: 'Port city, financial hub, beaches',
    famous_products: 'Textiles, seafood, leather goods',
    emergency_police: '15',
    emergency_ambulance: '1122',
    emergency_fire: '16',
    region: 'South Asia',
    is_active: true,
  },
  // Baked families (static conversion): Faisalabad/Rawalpindi pages
  // exist on the live site from the baked registry but have no DB row;
  // real coordinates from CITY_DB so no stub (lat 0) content renders.
  'pakistan/punjab/faisalabad': {
    name: 'Faisalabad',
    city_slug: 'faisalabad',
    country: 'Pakistan',
    country_code: 'PK',
    country_slug: 'pakistan',
    province: 'Punjab',
    province_slug: 'punjab',
    lat: 31.4504,
    lng: 73.135,
    population: CENSUS_2023_POPULATION['pakistan/punjab/faisalabad'],
    timezone: 'Asia/Karachi',
    major_religion: 'Islam',
    primary_color: '#01411C',
    secondary_color: '#FFFFFF',
    emergency_police: '15',
    emergency_ambulance: '1122',
    emergency_fire: '16',
    region: 'South Asia',
    is_active: true,
  } as City,
  'pakistan/punjab/rawalpindi': {
    name: 'Rawalpindi',
    city_slug: 'rawalpindi',
    country: 'Pakistan',
    country_code: 'PK',
    country_slug: 'pakistan',
    province: 'Punjab',
    province_slug: 'punjab',
    lat: 33.5651,
    lng: 73.0169,
    timezone: 'Asia/Karachi',
    major_religion: 'Islam',
    primary_color: '#01411C',
    secondary_color: '#FFFFFF',
    emergency_police: '15',
    emergency_ambulance: '1122',
    emergency_fire: '16',
    region: 'South Asia',
    is_active: true,
  } as City,
  'uae/dubai/dubai': {
    name: 'Dubai',
    city_slug: 'dubai',
    country: 'UAE',
    country_code: 'AE',
    country_slug: 'uae',
    province: 'Dubai',
    province_slug: 'dubai',
    lat: 25.276987,
    lng: 55.296249,
    population: 3331420,
    timezone: 'Asia/Dubai',
    major_religion: 'Islam',
    religion_percent: 76,
    primary_color: '#00732F',
    secondary_color: '#FFFFFF',
    famous_for: 'Skyscrapers, luxury malls, desert experiences',
    famous_products: 'Gold, dates, luxury goods',
    emergency_police: '999',
    emergency_ambulance: '998',
    emergency_fire: '997',
    region: 'Middle East',
    is_active: true,
  },
  'uk/england/london': {
    name: 'London',
    city_slug: 'london',
    country: 'UK',
    country_code: 'GB',
    country_slug: 'uk',
    province: 'England',
    province_slug: 'england',
    lat: 51.5072,
    lng: -0.1276,
    population: 8982000,
    timezone: 'Europe/London',
    major_religion: 'Christianity',
    religion_percent: 48,
    primary_color: '#012169',
    secondary_color: '#FFFFFF',
    famous_for: 'Landmarks, finance, culture',
    famous_products: 'Fashion, finance, media',
    emergency_police: '999',
    emergency_ambulance: '999',
    emergency_fire: '999',
    region: 'Europe',
    is_active: true,
  },
  'saudi-arabia/makkah/mecca': {
    name: 'Mecca',
    city_slug: 'mecca',
    country: 'Saudi Arabia',
    country_code: 'SA',
    country_slug: 'saudi-arabia',
    province: 'Makkah',
    province_slug: 'makkah',
    lat: 21.3891,
    lng: 39.8579,
    population: 2000000,
    timezone: 'Asia/Riyadh',
    major_religion: 'Islam',
    religion_percent: 100,
    primary_color: '#006C35',
    secondary_color: '#FFFFFF',
    famous_for: 'Holy Kaaba, pilgrimage',
    famous_products: 'Dates, Zamzam water',
    emergency_police: '999',
    emergency_ambulance: '997',
    emergency_fire: '998',
    region: 'Middle East',
    is_active: true,
  },
  'turkey/istanbul/istanbul': {
    name: 'Istanbul',
    city_slug: 'istanbul',
    country: 'Turkey',
    country_code: 'TR',
    country_slug: 'turkey',
    province: 'Istanbul',
    province_slug: 'istanbul',
    lat: 41.0082,
    lng: 28.9784,
    population: 15460000,
    timezone: 'Europe/Istanbul',
    major_religion: 'Islam',
    religion_percent: 99,
    primary_color: '#E30A17',
    secondary_color: '#FFFFFF',
    famous_for: 'History, Bosphorus, bazaars',
    famous_products: 'Carpets, ceramics, spices',
    emergency_police: '155',
    emergency_ambulance: '112',
    emergency_fire: '110',
    region: 'Europe/Asia',
    is_active: true,
  },
};

// The live `cities` table (see supabase/schema.sql) uses `slug` and has no
// `is_active` column. Map a raw row onto the app-level City shape, keeping
// the hardcoded mock object as a base so fields the table does not carry
// (emergency numbers, famous products) still have their previous values.
function mapDbCityRow(row: Record<string, unknown>, fallback: City | null): City {
  const out: Record<string, unknown> = { ...(fallback ?? {}), ...row };
  out.city_slug = (row.slug as string) ?? (out.city_slug as string) ?? '';
  // Static conversion: the generated-stub fallback carries a
  // placeholder famous_for; the snapshot tagline must win over it.
  if (!out.famous_for || out.famous_for === 'A city waiting to be discovered') {
    out.famous_for = (row.tagline as string) || '';
  }
  if (!out.major_religion && row.major_faith) out.major_religion = row.major_faith;
  if (!out.religion_percent && row.major_faith_pct) out.religion_percent = row.major_faith_pct;
  // F3 — canonical override: a stale `cities` row (e.g. the 14M/16M/2M
  // seeds) must never resurface on compare or any other surface. The
  // row's own slugs key the lookup, so the legacy Islamabad spelling
  // (province_slug 'islamabad' in the seed) resolves via the alias in
  // the census module to the same figure as the canonical URL spelling.
  const rowKey = `${(row.country_slug as string) ?? (fallback?.country_slug as string) ?? ''}/${(row.province_slug as string) ?? (fallback?.province_slug as string) ?? ''}/${(row.slug as string) ?? (fallback?.city_slug as string) ?? ''}`;
  const census = censusPopulationFor(rowKey);
  if (census != null) out.population = census;
  out.is_active = true;
  return out as unknown as City;
}

export async function getCityData(
  country: string,
  province: string,
  city: string
): Promise<City | null> {
  // Static conversion (20 Dec 2026): snapshot lookup instead of live
  // Supabase. Snapshot cities (5) overlay the baked base; baked-only
  // families (Faisalabad/Rawalpindi) resolve from the baked registry.
  const row = SNAPSHOT.cities.find(
    (r) => r.country_slug === country && r.province_slug === province && r.slug === city,
  );
  if (row) {
    return mapDbCityRow(row as Record<string, unknown>, getMockCityData(country, province, city));
  }
  return getMockCityData(country, province, city);
}

function getMockCityData(country: string, province: string, city: string): City | null {
  const key = `${country}/${province}/${city}`;

  // F3 — the dev-only mock is a fallback, never a second source: a
  // census city always resolves to the census figure here too, so a
  // compare page rendered without Supabase shows the same number as
  // the city page. (The old mock figures matched nothing and are
  // deleted.)
  const census = censusPopulationFor(key);

  // Check if we have hardcoded mock data
  if (MOCK_CITIES[key]) {
    const mock = MOCK_CITIES[key];
    return census != null ? { ...mock, population: census } : mock;
  }

  // Generate default city object
  const generated: City = {
    name: city.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
    city_slug: city,
    country: country.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
    // PC1 root-cause fix: never derive an ISO2 code by truncating the
    // slug — "pakistan".slice(0,2) is "PA", which is Panama. Use the
    // canonical slug -> ISO2 map (pakistan -> PK).
    country_code: countrySlugToIso2(country),
    country_slug: country,
    province: province.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
    province_slug: province,
    lat: 0,
    lng: 0,
    population: 0,
    timezone: 'UTC',
    major_religion: 'Unknown',
    religion_percent: 0,
    primary_color: '#1a1a2e',
    secondary_color: '#FFFFFF',
    famous_for: 'A city waiting to be discovered',
    famous_products: '',
    emergency_police: '911',
    emergency_ambulance: '911',
    emergency_fire: '911',
    region: 'Unknown',
    is_active: true,
  };
  if (census != null) generated.population = census;
  return generated;
}

// Export async function to fetch multiple cities (snapshot-backed)
export async function getCitiesData(
  citySlugs: string[]
): Promise<City[]> {
  return SNAPSHOT.cities
    .filter((r) => citySlugs.includes(r.slug as string))
    .map((r) => mapDbCityRow(r as Record<string, unknown>, null));
}
