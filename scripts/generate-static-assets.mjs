#!/usr/bin/env node
// Generate Cloudflare static assets at build time (prebuild):
//   public/_redirects  — proxy.ts replacements (compare reversals,
//                        alias 301s, retired personality slugs)
//   public/_headers    — /images cache rule (was next.config headers)
//                        + ICS content type/disposition
//   public/embed/calendar/pakistan/index.html — embed widget, current
//                        month rendered in the visitor's browser from
//                        baked snapshot entries
//   public/pakistan/calendar/ics-<year>.ics — per-year ICS downloads
//                        (+ extensionless `ics` = current year, the
//                        legacy URL)
// Source of truth: src/data/snapshot/events.json + compare registry.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');

// ── _redirects ────────────────────────────────────────────────────────
const pairsSrc = readFileSync(join(root, 'src/lib/compare-pairs.ts'), 'utf8');
const pairs = [...pairsSrc.matchAll(/pair\('(?:city|province|country|continent|ocean)', '([^']+)', '([^']+)'\)/g)]
  .map((m) => [m[1], m[2]]);
if (pairs.length !== 37) {
  throw new Error(`FATAL: expected 37 canonical compare pairs, parsed ${pairs.length}`);
}
const redirects = [
  '# WorldCityHub redirects (static conversion, generated at build).',
  '# Replaces src/proxy.ts. Note: worldcityhub.vercel.app host redirect',
  '# cannot live here (that host stays on Vercel while its team is paused).',
  ...pairs.map(([a, b]) => `/compare/${b}-vs-${a} /compare/${a}-vs-${b} 301`),
  '/pakistan/islamabad/islamabad /pakistan/islamabad-capital-territory/islamabad 301',
  '/pakistan/kpk /pakistan/khyber-pakhtunkhwa 301',
  '/personalities/abdus-salam /personalities/dr-abdus-salam 301',
  '/personalities/muhammad-ali-jinnah /personalities/quaid-e-azam-jinnah 301',
];
writeFileSync(join(pub, '_redirects'), redirects.join('\n') + '\n');

// ── _headers ──────────────────────────────────────────────────────────
const currentYear = Number(
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi', year: 'numeric' }).format(new Date()),
);
writeFileSync(join(pub, '_headers'), [
  '# WorldCityHub headers (static conversion, generated at build).',
  '/images/*',
  '  Cache-Control: public, max-age=604800, stale-while-revalidate=86400',
  '/embed/*',
  '  Cache-Control: public, max-age=300',
  '/pakistan/calendar/ics',
  '  Content-Type: text/calendar; charset=utf-8',
  `  Content-Disposition: attachment; filename="worldcityhub-pakistan-calendar-${currentYear}.ics"`,
  '/pakistan/calendar/ics-*.ics',
  '  Content-Type: text/calendar; charset=utf-8',
  '',
].join('\n'));

// ── Calendar entries from snapshot ────────────────────────────────────
const events = JSON.parse(readFileSync(join(root, 'src/data/snapshot/events.json'), 'utf8'));
if (!Array.isArray(events) || events.length !== 20) {
  throw new Error(`FATAL: snapshot events expected 20 rows, got ${events?.length}`);
}
const tzFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Karachi', year: 'numeric', month: '2-digit', day: '2-digit',
});
const clean = (s) => (s ?? '').replace(/ — /g, ', ').replace(/—/g, '-');
const entries = events
  .filter((e) => e.status === 'approved' && e.verified === true)
  .map((e) => ({
    id: `wch-${e.id}`,
    title: clean(e.title),
    kind: e.city_slug ? 'event' : 'holiday',
    date: tzFmt.format(new Date(e.starts_at)),
    endDate: e.ends_at ? tzFmt.format(new Date(e.ends_at)) : undefined,
    startsAtIso: e.starts_at,
    endsAtIso: e.ends_at ?? undefined,
    cityLabel: e.city_slug
      ? e.city_slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
      : 'Nationwide',
    venue: e.venue ? clean(e.venue) : undefined,
    description: clean(e.description ?? ''),
    sourceName: e.source_name ?? undefined,
  }))
  .sort((a, b) => a.date.localeCompare(b.date));

// ── Embed calendar widget (current month in visitor's browser) ───────
const embedDir = join(pub, 'embed/calendar/pakistan');
mkdirSync(embedDir, { recursive: true });
const embedHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Pakistan Calendar by WorldCityHub</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; background: #0a0f1e; color: #fff; padding: 14px; }
  .head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
  .head h1 { font-size: 16px; font-weight: 700; }
  .head .mo { color: #9fd8e8; font-size: 14px; font-weight: 600; white-space: nowrap; }
  .grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; margin-top: 10px; }
  .wd { text-align: center; font-size: 10px; color: #8a93a6; padding: 2px 0; }
  .cell { min-height: 40px; border-radius: 8px; padding: 4px; background: rgba(255,255,255,.04); display: flex; flex-direction: column; }
  .cell.empty { background: transparent; }
  .cell.today { outline: 1.5px solid #67e8f9; background: rgba(103,232,249,.10); }
  .cell .num { font-size: 11px; font-weight: 600; color: #c9d2e0; text-align: right; }
  .dots { display: flex; gap: 3px; margin-top: auto; }
  .dot { display: inline-block; width: 7px; height: 7px; border-radius: 999px; flex: none; }
  .dot.hol { background: #34d399; }
  .dot.evt { background: #67e8f9; }
  ul { list-style: none; margin-top: 12px; border-top: 1px solid rgba(255,255,255,.08); }
  li { display: flex; align-items: center; gap: 8px; padding: 7px 2px; border-bottom: 1px solid rgba(255,255,255,.06); font-size: 13px; }
  li .date { color: #9fd8e8; font-weight: 600; width: 52px; flex: none; }
  li.none { color: #8a93a6; }
  .foot { margin-top: 12px; text-align: center; font-size: 12px; color: #8a93a6; }
  .foot a { color: #67e8f9; font-weight: 700; text-decoration: none; }
  .foot a:hover { text-decoration: underline; }
</style>
</head>
<body>
  <div class="head"><h1>Pakistan Calendar</h1><span class="mo" id="mo"></span></div>
  <div class="grid" id="grid"></div>
  <ul id="list"></ul>
  <p class="foot">Calendar by <a href="https://worldcityhub.com/pakistan/calendar" target="_top" rel="noopener">WorldCityHub</a> · <a href="https://worldcityhub.com/pakistan/calendar" target="_top" rel="noopener">Full year, downloads &amp; embed</a></p>
<script>
// Current month rendered in the visitor's browser (Asia/Karachi
// today) from baked snapshot entries — never a stale month.
var ENTRIES = ${JSON.stringify(entries.map(({ id, title, kind, date }) => ({ id, title, kind, date })))};
var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
var todayIso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
var year = Number(todayIso.slice(0, 4)), monthIdx = Number(todayIso.slice(5, 7)) - 1;
document.getElementById('mo').textContent = MONTHS[monthIdx] + ' ' + year;
document.title = 'Pakistan Calendar ' + year + ' by WorldCityHub';
var byDate = {};
ENTRIES.forEach(function (e) { (byDate[e.date] = byDate[e.date] || []).push(e); });
var esc = function (s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); };
var cells = ['Mo','Tu','We','Th','Fr','Sa','Su'].map(function (d) { return '<div class="wd">' + d + '</div>'; });
var lead = (new Date(Date.UTC(year, monthIdx, 1)).getUTCDay() + 6) % 7;
var days = new Date(Date.UTC(year, monthIdx + 1, 0)).getUTCDate();
for (var i = 0; i < lead; i++) cells.push('<div class="cell empty"></div>');
for (var d = 1; d <= days; d++) {
  var iso = year + '-' + String(monthIdx + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
  var dayEntries = byDate[iso] || [];
  var dots = dayEntries.map(function (e) {
    return '<span class="dot ' + (e.kind === 'holiday' ? 'hol' : 'evt') + '" title="' + esc(e.title) + '"></span>';
  }).join('');
  var cls = ['cell', iso === todayIso ? 'today' : '', dayEntries.length ? 'has' : ''].filter(Boolean).join(' ');
  cells.push('<div class="' + cls + '"><span class="num">' + d + '</span><span class="dots">' + dots + '</span></div>');
}
document.getElementById('grid').innerHTML = cells.join('');
var monthEntries = ENTRIES.filter(function (e) { return Number(e.date.slice(5, 7)) - 1 === monthIdx && Number(e.date.slice(0, 4)) === year; });
document.getElementById('list').innerHTML = monthEntries.length
  ? monthEntries.map(function (e) {
      var label = new Date(e.date + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
      return '<li><span class="date">' + label + '</span><span class="dot ' + (e.kind === 'holiday' ? 'hol' : 'evt') + '"></span><span>' + esc(e.title) + '</span></li>';
    }).join('')
  : '<li class="none">No holidays or events listed this month.</li>';
</script>
</body>
</html>
`;
writeFileSync(join(embedDir, 'index.html'), embedHtml);

// ── ICS per year + legacy extensionless current-year file ────────────
const icsEscape = (s) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const fold = (line) => {
  if (line.length <= 75) return line;
  const out = [line.slice(0, 75)];
  let rest = line.slice(75);
  while (rest.length > 74) { out.push(' ' + rest.slice(0, 74)); rest = rest.slice(74); }
  if (rest) out.push(' ' + rest);
  return out.join('\r\n');
};
const basicDate = (d) => d.replace(/-/g, '');
const addDays = (d, n) => {
  const x = new Date(`${d}T12:00:00Z`);
  x.setUTCDate(x.getUTCDate() + n);
  return x.toISOString().slice(0, 10);
};
const basicDateTime = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const calendarUrl = 'https://worldcityhub.com/pakistan/calendar';
function buildIcs(year) {
  const stamp = basicDateTime(new Date().toISOString());
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//WorldCityHub//Country Calendar//EN',
    `X-WR-CALNAME:WorldCityHub: Pakistan Calendar ${year}`, 'X-WR-TIMEZONE:Asia/Karachi',
  ];
  for (const e of entries.filter((x) => x.date.startsWith(`${year}-`))) {
    const desc = [
      e.kind === 'holiday' ? 'Public holiday in Pakistan.' : `Event in ${e.cityLabel}, Pakistan.`,
      e.description, `Listed by WorldCityHub: ${calendarUrl}`,
      e.sourceName ? `Source: ${e.sourceName}` : '',
    ].filter(Boolean).join('\n');
    lines.push('BEGIN:VEVENT', `UID:${e.id}@worldcityhub.com`, `DTSTAMP:${stamp}`);
    if (e.kind === 'holiday') {
      lines.push(`DTSTART;VALUE=DATE:${basicDate(e.date)}`);
      lines.push(`DTEND;VALUE=DATE:${basicDate(addDays(e.endDate ?? e.date, 1))}`);
    } else if (e.startsAtIso) {
      lines.push(`DTSTART:${basicDateTime(e.startsAtIso)}`);
      lines.push(`DTEND:${basicDateTime(e.endsAtIso ?? e.startsAtIso)}`);
    } else {
      lines.push(`DTSTART;VALUE=DATE:${basicDate(e.date)}`);
      lines.push(`DTEND;VALUE=DATE:${basicDate(addDays(e.date, 1))}`);
    }
    lines.push(`SUMMARY:${icsEscape(e.title)}`, `DESCRIPTION:${icsEscape(desc)}`);
    if (e.venue && e.kind === 'event') lines.push(`LOCATION:${icsEscape(e.venue)}`);
    lines.push(`URL:${calendarUrl}`, 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
const icsDir = join(pub, 'pakistan/calendar');
mkdirSync(icsDir, { recursive: true });
for (let y = 2025; y <= currentYear + 2; y++) {
  writeFileSync(join(icsDir, `ics-${y}.ics`), buildIcs(y));
}
writeFileSync(join(icsDir, 'ics'), buildIcs(currentYear));
console.log(`static assets: _redirects (${redirects.length} lines), _headers, embed calendar, ICS 2025-${currentYear + 2}`);
