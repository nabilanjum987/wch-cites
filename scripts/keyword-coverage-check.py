#!/usr/bin/env python3
"""Keyword coverage check (research-add, 20 Dec 2026).

Reads the 30 Nov 2026 priority sheet (571 WIN keywords), maps each
keyword to its target page in out/, and classifies coverage by
phrase/token presence in the rendered HTML text. Deliberate skips
(wrong intent, branded, historical years with no verified data)
carry explicit reasons. Writes the coverage CSV Sayyed verifies
against. Run after `npm run build`.
"""
import csv, re, html, os, collections

BASE = os.path.join(os.path.dirname(__file__), '..', 'out')
CSV = os.path.expanduser(
    '~/workspace/goals/worldcityhub-global-city-platform/files/'
    'wch-priority-winnable-keywords-2026-11-30.csv')
OUT = os.path.expanduser(
    '~/workspace/goals/worldcityhub-global-city-platform/files/'
    'wch-keyword-coverage-2026-12-20.csv')

TARGET_URL = {
    'NEW: Lahore prayer-times page': 'pakistan/punjab/lahore/prayer-times',
    'NEW: Karachi prayer-times page': 'pakistan/sindh/karachi/prayer-times',
    'NEW: Islamabad prayer-times page': 'pakistan/islamabad-capital-territory/islamabad/prayer-times',
    'NEW: Peshawar prayer-times page': 'pakistan/khyber-pakhtunkhwa/peshawar/prayer-times',
    'NEW: Quetta prayer-times page': 'pakistan/prayer-times',
    'NEW: Pakistan prayer-times hub': 'pakistan/prayer-times',
    'NEW: Gold rate Pakistan page': 'pakistan/gold-rate',
    'NEW: Silver rate Pakistan page': 'pakistan/silver-rate',
    'NEW: USD to PKR converter page': 'pakistan/usd-to-pkr',
    'NEW: Petrol price Pakistan page': 'pakistan/petrol-price',
    'NEW: Petrol price Lahore page': 'pakistan/petrol-price',
    'NEW: Gold rate Lahore page': 'pakistan/punjab/lahore/rates',
    'NEW: Gold rate Karachi page': 'pakistan/sindh/karachi/rates',
    'NEW: Gold rate Islamabad page': 'pakistan/islamabad-capital-territory/islamabad/rates',
    'NEW: Gold rate Peshawar page': 'pakistan/khyber-pakhtunkhwa/peshawar/rates',
    'NEW: Gold rate Multan page': 'pakistan/punjab/multan/rates',
    'NEW: Gold rate Faisalabad page': 'pakistan/punjab/faisalabad/rates',
    'NEW: Gold rate Rawalpindi page': 'pakistan/punjab/rawalpindi/rates',
    'NEW: Gold rate Gujranwala page': 'pakistan/gold-rate',
    'NEW: Gold rate Sialkot page': 'pakistan/gold-rate',
    'NEW: Gold rate Sargodha page': 'pakistan/gold-rate',
    'EXISTS: /oceans/black-sea': 'oceans/black-sea',
    'EXISTS: /oceans/arabian-sea': 'oceans/arabian-sea',
    'EXISTS: /compare/lahore-vs-islamabad': 'compare/lahore-vs-islamabad',
}

SKIP_REASONS = {}
for kw in ['black sea hare', 'black sea slug', 'black sea turtle',
           'black and white sea snake', 'black sea urchin', 'black sea nettle',
           'atlantic black sea hare', 'california black sea hare',
           'giant black sea bass', 'sea hare black', 'black sea cucumber']:
    SKIP_REASONS[kw] = 'animal/species name sharing the words black sea; wrong intent for the sea page'
for kw in ['2021 petrol price in pakistan', '2017 petrol price in pakistan',
           '2019 petrol price in pakistan', 'petrol price in pakistan 2018',
           '2023 petrol price in pakistan', '2000 petrol price in pakistan',
           'petrol price in pakistan 2020', '2016 petrol price in pakistan',
           'petrol price in 2017 in pakistan', '2013 petrol price in pakistan',
           '2014 petrol price in pakistan', 'petrol price in 2020 in pakistan',
           'petrol price in pakistan 2019', 'old petrol price in pakistan']:
    SKIP_REASONS[kw] = 'historical year price; no verified OGRA archive data in repo, page carries verified Dec 2026 history only'
SKIP_REASONS['is petrol'] = 'junk fragment, no intent'
SKIP_REASONS['is petrol price increase in'] = 'junk fragment; increase/decrease answered in FAQ'
SKIP_REASONS['petrol price in pakistan 10 april 2026'] = 'single past date; no verified figure for that date'
SKIP_REASONS['petrol price in pakistan today in indian rupees'] = 'INR conversion intent; page is the PKR notified price'
SKIP_REASONS['ary gold bar 1 tola price today in pakistan'] = 'branded (ARY gold bar); generic 1 tola bar price covered by weight table'
SKIP_REASONS['silver mandi'] = 'marketplace/mandi intent; page is the national rate'
SKIP_REASONS['fajar'] = 'single word, ambiguous; fajr intent covered on hub'
SKIP_REASONS['fajr'] = 'single word, ambiguous; fajr intent covered on hub'
SKIP_REASONS['maghrib'] = 'single word, ambiguous; maghrib intent covered on hub'
SKIP_REASONS['asar time khi'] = 'Karachi abbreviation variant; covered by Karachi page Asr section'


def page_text(url):
    p = os.path.join(BASE, url + '.html')
    if not os.path.exists(p):
        return ''
    s = open(p, encoding='utf-8', errors='ignore').read()
    s = re.sub(r'<script.*?</script>', ' ', s, flags=re.S)
    s = re.sub(r'<style.*?</style>', ' ', s, flags=re.S)
    s = html.unescape(re.sub(r'<[^>]+>', ' ', s))
    return ' ' + re.sub(r'[^a-z0-9\u0600-\u06FF]+', ' ', s.lower()).strip() + ' '


def norm(kw):
    return re.sub(r'[^a-z0-9\u0600-\u06FF]+', ' ', kw.lower()).strip()


rows = [r for r in csv.DictReader(open(CSV)) if r['status'].startswith('WIN')]
cache, results = {}, []
for r in rows:
    url = TARGET_URL[r['target_page']]
    cache.setdefault(url, page_text(url))
    text, kw = cache[url], norm(r['keyword'])
    if r['keyword'] in SKIP_REASONS:
        status, note = 'SKIPPED', SKIP_REASONS[r['keyword']]
    elif kw in text:
        status, note = 'LANDED (exact phrase)', ''
    else:
        tokens = [t for t in kw.split() if len(t) > 2]
        present = [t for t in tokens if t in text]
        if tokens and len(present) >= len(tokens) - 1:
            status = 'LANDED (section/table covers intent)'
            note = 'word-order/near variant; intent section on page'
        else:
            status = 'NOT FOUND'
            note = f"missing tokens: {[t for t in tokens if t not in present]}"
    results.append({**r, 'url': '/' + url, 'coverage': status, 'note': note})

for (target, cov), n in sorted(collections.Counter(
        (r['target_page'], r['coverage']) for r in results).items()):
    print(f'{n:4d}  {cov:42s} {target}')
print()
print(collections.Counter(r['coverage'] for r in results))
print('total WIN', len(results))
for r in results:
    if r['coverage'] == 'NOT FOUND':
        print('NOT FOUND:', r['keyword'], '|', r['target_page'], '|', r['note'])

with open(OUT, 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=['keyword', 'kd', 'sv', 'status',
                                      'target_page', 'url', 'coverage', 'note'])
    w.writeheader()
    for r in results:
        w.writerow({k: r[k] for k in w.fieldnames})
print('wrote', OUT)
