// ── Build-time snapshot dataset (static conversion, 20 Dec 2026) ────────
// Source of truth: Supabase Table Editor CSV exports by Sayyed on
// 20 Dec 2026, converted by scripts/snapshot-from-csv.py into
// src/data/snapshot/*.json. The static build reads ONLY this dataset
// for database content — no live Supabase reads at build or runtime
// (forms still insert directly into Supabase from the browser).
//
// FAIL LOUDLY: a missing/empty/short table throws at import time and
// breaks the build. Silent degradation to seed/mock content was the
// bug this conversion fixes (17 personality pages vanished in the
// env-less scratch build). Baked registries remain the fallback only
// where they always were the curated base (oceans/wonders overlay,
// compare_pairs/conflicts which are empty in the DB).

import personalities from '@/data/snapshot/personalities.json';
import cities from '@/data/snapshot/cities.json';
import countries from '@/data/snapshot/countries.json';
import provinces from '@/data/snapshot/provinces.json';
import events from '@/data/snapshot/events.json';
import wonders from '@/data/snapshot/wonders.json';
import wonderMedia from '@/data/snapshot/wonder_media.json';
import wonderSources from '@/data/snapshot/wonder_sources.json';
import oceans from '@/data/snapshot/oceans.json';
import oceanMedia from '@/data/snapshot/ocean_media.json';
import oceanSources from '@/data/snapshot/ocean_sources.json';
import oceansSeas from '@/data/snapshot/oceans_seas.json';
import emergencyContacts from '@/data/snapshot/emergency_contacts.json';
import famousFoods from '@/data/snapshot/famous_foods.json';
import heritageProducts from '@/data/snapshot/heritage_products.json';
import holidays from '@/data/snapshot/holidays.json';
import horoscopeSigns from '@/data/snapshot/horoscope_signs.json';
import landmarks from '@/data/snapshot/landmarks.json';
import nationalTeams from '@/data/snapshot/national_teams.json';
import naturalResources from '@/data/snapshot/natural_resources.json';

export type SnapshotRow = Record<string, unknown>;

// Expected row counts from the verified 20 Dec 2026 export. A fresh
// export with different counts must update this table AND the
// converter script together — that friction is deliberate.
const EXPECTED: Record<string, number> = {
  personalities: 37,
  cities: 5,
  countries: 1,
  provinces: 3,
  events: 20,
  wonders: 18,
  wonder_media: 25,
  wonder_sources: 43,
  oceans: 16,
  ocean_media: 14,
  ocean_sources: 26,
  oceans_seas: 6,
  emergency_contacts: 9,
  famous_foods: 6,
  heritage_products: 6,
  holidays: 8,
  horoscope_signs: 12,
  landmarks: 8,
  national_teams: 3,
  natural_resources: 6,
};

function checked(name: string, rows: unknown): SnapshotRow[] {
  const expected = EXPECTED[name];
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error(
      `SNAPSHOT FATAL: table "${name}" is missing or empty in src/data/snapshot/. ` +
        'Re-export from Supabase and run scripts/snapshot-from-csv.py. Refusing to build with stub content.',
    );
  }
  if (rows.length !== expected) {
    throw new Error(
      `SNAPSHOT FATAL: table "${name}" has ${rows.length} rows, expected ${expected} ` +
        '(20 Dec 2026 export). If this is a fresh export, update EXPECTED in src/lib/snapshot.ts ' +
        'and TABLES in scripts/snapshot-from-csv.py together.',
    );
  }
  return rows as SnapshotRow[];
}

export const SNAPSHOT = {
  personalities: checked('personalities', personalities),
  cities: checked('cities', cities),
  countries: checked('countries', countries),
  provinces: checked('provinces', provinces),
  events: checked('events', events),
  wonders: checked('wonders', wonders),
  wonder_media: checked('wonder_media', wonderMedia),
  wonder_sources: checked('wonder_sources', wonderSources),
  oceans: checked('oceans', oceans),
  ocean_media: checked('ocean_media', oceanMedia),
  ocean_sources: checked('ocean_sources', oceanSources),
  oceans_seas: checked('oceans_seas', oceansSeas),
  emergency_contacts: checked('emergency_contacts', emergencyContacts),
  famous_foods: checked('famous_foods', famousFoods),
  heritage_products: checked('heritage_products', heritageProducts),
  holidays: checked('holidays', holidays),
  horoscope_signs: checked('horoscope_signs', horoscopeSigns),
  landmarks: checked('landmarks', landmarks),
  national_teams: checked('national_teams', nationalTeams),
  natural_resources: checked('natural_resources', naturalResources),
} as const;

export type SnapshotTable = keyof typeof SNAPSHOT;
