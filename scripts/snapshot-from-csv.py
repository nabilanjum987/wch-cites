#!/usr/bin/env python3
"""Convert Supabase table CSV exports (Sayyed, 20 Dec 2026) to the JSON
snapshot dataset in src/data/snapshot/. The snapshot is the build-time
source of truth for the static site; re-run this after a fresh export.

Usage: python3 scripts/snapshot-from-csv.py [csv_dir]
Default csv_dir: ~/workspace/user/files
"""
import csv, json, os, re, sys

TABLES = {
    'personalities': 37, 'cities': 5, 'countries': 1, 'provinces': 3,
    'events': 20, 'wonders': 18, 'wonder_media': 25, 'wonder_sources': 43,
    'oceans': 16, 'ocean_media': 14, 'ocean_sources': 26, 'oceans_seas': 6,
    'emergency_contacts': 9, 'famous_foods': 6, 'heritage_products': 6,
    'holidays': 8, 'horoscope_signs': 12, 'landmarks': 8,
    'national_teams': 3, 'natural_resources': 6,
}
# Columns that must stay strings even when they look numeric.
TEXT_COLS = {'slug','name','code','number','utc_offset','timezone','wikidata_qid',
             'unesco_id','entry_fee','date_fixed','date_range','birth_date',
             'death_date','starts_at','ends_at','created_at','updated_at',
             'checked_at','last_verified_at','taken_at','marine_timezone',
             'independence','established','built_year','birth_year','death_year',
             'founded_year','featured_month','lucky_number','current_ranking'}
INT_RE = re.compile(r'^-?\d+$')
FLOAT_RE = re.compile(r'^-?\d+\.\d+$')

def coerce(col, v):
    if v is None or v == '':
        return None
    if v in ('true', 'false'):
        return v == 'true'
    if v[0] in '[{':
        try:
            return json.loads(v)
        except json.JSONDecodeError:
            return v
    if col not in TEXT_COLS:
        if INT_RE.match(v):
            return int(v)
        if FLOAT_RE.match(v):
            return float(v)
    return v

def main():
    csv_dir = os.path.expanduser(sys.argv[1] if len(sys.argv) > 1 else '~/workspace/user/files')
    out_dir = os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'snapshot')
    os.makedirs(out_dir, exist_ok=True)
    manifest = {}
    for table, expected in TABLES.items():
        path = os.path.join(csv_dir, f'{table}_rows.csv')
        if not os.path.exists(path):
            sys.exit(f'FATAL: missing export {path}')
        with open(path, encoding='utf-8') as f:
            rows = [{k: coerce(k, v) for k, v in r.items()} for r in csv.DictReader(f)]
        if len(rows) != expected:
            sys.exit(f'FATAL: {table} has {len(rows)} rows, expected {expected} (20 Dec 2026 export)')
        with open(os.path.join(out_dir, f'{table}.json'), 'w', encoding='utf-8') as f:
            json.dump(rows, f, ensure_ascii=False, indent=1)
            f.write('\n')
        manifest[table] = len(rows)
        print(f'{table}: {len(rows)} rows')
    with open(os.path.join(out_dir, 'manifest.json'), 'w', encoding='utf-8') as f:
        json.dump({'exported': '2026-12-20', 'source': 'Supabase Table Editor CSV export by Sayyed',
                   'tables': manifest}, f, indent=1)
        f.write('\n')
    print('snapshot written to', os.path.normpath(out_dir))

if __name__ == '__main__':
    main()
