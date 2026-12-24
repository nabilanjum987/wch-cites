'use client';
import Link from 'next/link';
import { useMemo } from 'react';

const SIGNS = [
  { name: 'Aries',       dates: 'Mar 21 – Apr 19', element: 'Fire',  color: '#ef4444', slug: 'aries'       },
  { name: 'Taurus',      dates: 'Apr 20 – May 20', element: 'Earth', color: '#10b981', slug: 'taurus'      },
  { name: 'Gemini',      dates: 'May 21 – Jun 20', element: 'Air',   color: '#f59e0b', slug: 'gemini'      },
  { name: 'Cancer',      dates: 'Jun 21 – Jul 22', element: 'Water', color: '#3b82f6', slug: 'cancer'      },
  { name: 'Leo',         dates: 'Jul 23 – Aug 22', element: 'Fire',  color: '#f97316', slug: 'leo'         },
  { name: 'Virgo',       dates: 'Aug 23 – Sep 22', element: 'Earth', color: '#10b981', slug: 'virgo'       },
  { name: 'Libra',       dates: 'Sep 23 – Oct 22', element: 'Air',   color: '#a855f7', slug: 'libra'       },
  { name: 'Scorpio',     dates: 'Oct 23 – Nov 21', element: 'Water', color: '#6366f1', slug: 'scorpio'     },
  { name: 'Sagittarius', dates: 'Nov 22 – Dec 21', element: 'Fire',  color: '#ef4444', slug: 'sagittarius' },
  { name: 'Capricorn',   dates: 'Dec 22 – Jan 19', element: 'Earth', color: '#84cc16', slug: 'capricorn'   },
  { name: 'Aquarius',    dates: 'Jan 20 – Feb 18', element: 'Air',   color: '#06b6d4', slug: 'aquarius'    },
  { name: 'Pisces',      dates: 'Feb 19 – Mar 20', element: 'Water', color: '#8b5cf6', slug: 'pisces'      },
];

// Chinese zodiac animal + element from the 60-year cycle (Batch A8:
// 2026 is the Fire Horse, not Wood). Element changes every two years:
// Wood, Fire, Earth, Metal, Water. Year 4 CE was a Wood Rat year.
const CHINESE_ANIMALS = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
const CHINESE_ELEMENTS = [
  { name: 'Wood', char: '木' },
  { name: 'Fire', char: '火' },
  { name: 'Earth', char: '土' },
  { name: 'Metal', char: '金' },
  { name: 'Water', char: '水' },
];
function chineseYearOf(year: number) {
  const offset = year - 4;
  const element = CHINESE_ELEMENTS[Math.floor(((offset % 10) + 10) % 10 / 2)];
  return { animal: CHINESE_ANIMALS[((offset % 12) + 12) % 12], element: element.name, char: element.char };
}

function getTodaySign() {
  const now = new Date();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return SIGNS[0];
  if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return SIGNS[1];
  if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) return SIGNS[2];
  if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) return SIGNS[3];
  if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return SIGNS[4];
  if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return SIGNS[5];
  if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) return SIGNS[6];
  if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) return SIGNS[7];
  if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) return SIGNS[8];
  if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) return SIGNS[9];
  if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return SIGNS[10];
  return SIGNS[11];
}

export default function HoroscopeSection() {
  const todaySign = useMemo(() => getTodaySign(), []);
  const year = new Date().getFullYear();
  const chineseYear = chineseYearOf(year);
  const hijriDate = new Date().toLocaleDateString('ar-SA-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="space-y-6">
      {/* Today's cosmic snapshot */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href={`/horoscope/${todaySign.slug}`} className="no-underline group">
          <div className="rounded-2xl border overflow-hidden transition-all group-hover:scale-[1.01] h-full"
            style={{ background: `linear-gradient(135deg, ${todaySign.color}20, var(--bg))`, borderColor: `${todaySign.color}40` }}>
            {/* Owner call, 8 Nov 2026: the emoji glyphs read as
                clip-art next to the site's real photos, so the sign
                visuals are Sidney Hall's 1825 star plates (public
                domain, the same plates the horoscope pages use).
                Credits sit below each image, never on it (G3). */}
            <div className="h-40 overflow-hidden flex items-center justify-center" style={{ background: '#0b1026' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/images/horoscope/${todaySign.slug}.webp`} alt={`${todaySign.name} star plate by Sidney Hall`} width={600} height={400} loading="eager" decoding="async" className="h-full w-full object-contain" />
            </div>
            <div className="px-5 pt-2 text-right text-[10px] t-text-30">Sidney Hall, Urania's Mirror (1825) · public domain</div>
            <div className="p-5">
            <div className="t-text-40 text-xs uppercase tracking-wider mb-1">Today's Western Sign</div>
            <div className="t-text font-bold text-xl">{todaySign.name}</div>
            <div className="sub-desc mt-1">{todaySign.dates}</div>
            <div className="t-text-30 text-xs mt-2">{todaySign.element} sign · Full reading →</div>
            </div>
          </div>
        </Link>

        <Link href="/horoscope" className="no-underline group">
          <div className="rounded-2xl border overflow-hidden transition-all group-hover:scale-[1.01] h-full"
            style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.15), var(--bg))', borderColor: 'rgba(245,158,11,0.3)' }}>
            <div className="h-40 overflow-hidden t-panel-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/home28/horo-chinese.webp" alt="A Chinese dragon dance" width={900} height={300} loading="eager" decoding="async" className="h-full w-full object-cover" />
            </div>
            <div className="px-5 pt-2 text-right text-[10px] t-text-30">Caseman · public domain</div>
            <div className="p-5">
            <div className="t-text-40 text-xs uppercase tracking-wider mb-1">Chinese Zodiac {year}</div>
            <div className="t-text font-bold text-xl">Year of the {chineseYear.animal}</div>
            <div className="sub-desc mt-1">{chineseYear.char} {chineseYear.element} element</div>
            <div className="t-text-30 text-xs mt-2">Chinese traditions & forecast →</div>
            </div>
          </div>
        </Link>

        <Link href="/horoscope" className="no-underline group">
          <div className="rounded-2xl border overflow-hidden transition-all group-hover:scale-[1.01] h-full"
            style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.15), var(--bg))', borderColor: 'rgba(16,185,129,0.3)' }}>
            <div className="h-40 overflow-hidden t-panel-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/home28/horo-islamic.webp" alt="A crescent moon in the night sky" width={900} height={300} loading="eager" decoding="async" className="h-full w-full object-cover" />
            </div>
            <div className="px-5 pt-2 text-right text-[10px] t-text-30">P. Bramwell Y0kwetahoe · public domain</div>
            <div className="p-5">
            <div className="t-text-40 text-xs uppercase tracking-wider mb-1">Islamic Calendar</div>
            <div className="t-text font-bold text-lg">{hijriDate}</div>
            <div className="sub-desc mt-1">Hijri date · Moon sighting</div>
            <div className="t-text-30 text-xs mt-2">Full Islamic & Hebrew calendar →</div>
            </div>
          </div>
        </Link>
      </div>

      {/* All 12 signs grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
        {SIGNS.map((s) => (
          <Link key={s.slug} href={`/horoscope/${s.slug}`} className="no-underline group">
            <div className="rounded-xl border overflow-hidden transition-all group-hover:scale-[1.03]"
              style={{ backgroundColor: `${s.color}10`, borderColor: `${s.color}30` }}>
              <div className="h-24 flex items-center justify-center" style={{ background: '#0b1026' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/images/horoscope/${s.slug}.webp`} alt={`${s.name} star plate by Sidney Hall`} loading="eager" decoding="async" className="h-full w-full object-contain" />
              </div>
              <div className="p-2 text-center">
                <div className="t-text text-xs font-semibold">{s.name}</div>
                <div className="t-text-30 text-xs">{s.element}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <p className="text-center text-[11px] t-text-30 -mt-2">Star plates by Sidney Hall, from Urania's Mirror (1825) · public domain</p>

      <div className="text-center">
        <Link href="/horoscope"
          className="inline-block px-6 py-2.5 rounded-full border text-sm font-medium t-text-70 t-hover-text transition-all no-underline"
          style={{ borderColor: 'var(--border-15)', backgroundColor: 'var(--card)' }}>
          Full Horoscope: All Traditions →
        </Link>
      </div>
    </div>
  );
}
