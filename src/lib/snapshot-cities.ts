// Client-safe slice of the snapshot (static conversion, 20 Dec 2026).
// Client components import ONLY the small geography tables so the full
// snapshot dataset never ships in the browser bundle. Server code
// uses src/lib/snapshot.ts, which validates every table loudly.
import cities from '@/data/snapshot/cities.json';
import countries from '@/data/snapshot/countries.json';
import provinces from '@/data/snapshot/provinces.json';

export type SnapshotRow = Record<string, unknown>;

export const SNAPSHOT_CITIES = cities as unknown as SnapshotRow[];
export const SNAPSHOT_COUNTRIES = countries as unknown as SnapshotRow[];
export const SNAPSHOT_PROVINCES = provinces as unknown as SnapshotRow[];
