import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, BookOpen, MapPin } from 'lucide-react';
import { PersonalityHero } from '@/components/personality/PersonalityHero';
import { LifeTimeline } from '@/components/personality/LifeTimeline';
import { AchievementsSection } from '@/components/personality/AchievementsSection';
import { FamousWorksSection } from '@/components/personality/FamousWorksSection';
import { FamousQuotesSection } from '@/components/personality/FamousQuotesSection';
import { PersonalityBreadcrumb } from '@/components/personality/PersonalityBreadcrumb';
import { getPersonalityBySlug, getAllPersonalitySlugs, getRelatedPersonalities, personalityImagePosition } from '@/lib/personalities';
import { RelatedPersonalitiesSection } from '@/components/personality/RelatedPersonalitiesSection';
import { BUILT_CITIES, BUILT_COUNTRIES, BUILT_PROVINCES } from '@/lib/static-params';
import { PersonalityDescription } from '@/components/personality/PersonalityDescription';
import { DirectAnswer, FaqBlock, type AeoFaq } from '@/components/aeo/AnswerLayer';
import {
  generateTimelineParagraph, generateTimelineAfter,
  generateAchievementsParagraph, generateAchievementsAfter,
  generateWorksParagraph, generateWorksAfter,
  generateQuotesParagraph, generateQuotesAfter,
} from '@/lib/paragraphs/personality';

// ── Personality data ──────────────────────────────────────────────────────────
// Q14: profiles now come from src/lib/personalities.ts — the Supabase
// `personalities` dataset (migration 0005) with the extracted seed as
// fallback while the migration is unapplied. See the lib for the pool
// and 24-month rotation rules (package §16).

// ── Metadata ──────────────────────────────────────────────────────────────────

interface PageProps {
  params: Promise<{ slug: string }>;
}

// ── P4 + B2: meta-length helpers ──────────────────────────────────────────
// The helpers live in src/lib/seo/meta-fit.ts (shared with the B2
// acceptance script so the tested code is the shipped code). Caps are
// honoured on a word boundary for EVERY profile, and after the cut any
// trailing conjunction / preposition / article / separator is stripped
// repeatedly — a title can no longer render as
// "Faiz Ahmed Faiz — Poet of Resistance & | WorldCityHub". A cleaned
// remainder under 40% of the budget falls back to a clean short form.
import {
  fitMetaTitle,
  fitMetaDescription,
  fitOgTitle,
} from '@/lib/seo/meta-fit';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPersonalityBySlug(slug);
  if (!p) return { title: 'Personality Not Found | WorldCityHub' };
  // Defensive guard (CARD 0): the data layer guarantees a non-empty
  // description, but metadata generation must never be able to throw
  // on a profile field again — a bad record degrades to name + title,
  // it does not fail the build.
  const desc = (typeof p.description === 'string' ? p.description.trim() : '') || `${p.name}: ${p.title}`;
  return {
    title: fitMetaTitle(p.name, p.title),
    description: fitMetaDescription(desc, p.name, p.title),
    alternates: { canonical: `https://worldcityhub.com/personalities/${slug}` },
    openGraph: {
      title: fitOgTitle(p.name),
      description: fitMetaDescription(desc, p.name, p.title),
      images: p.imageUrl ? [{ url: p.imageUrl }] : [],
    },
  };
}

export async function generateStaticParams() {
  const slugs = await getAllPersonalitySlugs();
  return slugs.map(slug => ({ slug }));
}

// ── Page ──────────────────────────────────────────────────────────────────────

// ─── Batch 4 Item 2: AEO answer layer ─────────────────────────────────────
// Direct-answer block + FAQ block for the personalities template, composed
// ONLY from the profile record's own fields (description, birth/death
// dates, timeline, achievements, works, quotes) — no new facts. Questions
// follow the mined phrasings (see evidence/batch4-item2/question-bank.md:
// "Who is Imran Khan?", "Where was Allama Muhammad Iqbal born?", "What is
// the meaning of Khudi…?"). This template previously emitted no FAQPage
// schema, so the FAQ block emits it from the same array (emitSchema).
type Profile = Awaited<ReturnType<typeof getPersonalityBySlug>>;

// Sentence splitter (Batch A9 fix): the old regex split on every
// full stop and dropped any trailing fragment, so "(c. 1600)" and
// "(r. 1907–1955)" broke mid-bracket and a summary ending
// "…13 April 1952.)" lost its closing bracket in every FAQ that
// reused the sentence. Abbreviation/decimal/initial full stops are
// protected before splitting, closing brackets and quotes stay
// attached to their sentence, and a final fragment without terminal
// punctuation is kept instead of dropped.
function sOf(text: string): string[] {
  const PLACEHOLDER = '\u0001';
  const protectedText = text
    .replace(/\be\.g\./gi, `e${PLACEHOLDER}g${PLACEHOLDER}`)
    .replace(/\bi\.e\./gi, `i${PLACEHOLDER}e${PLACEHOLDER}`)
    .replace(/\b(c|r|dr|mr|mrs|ms|st|no|vs|approx)\./gi, `$1${PLACEHOLDER}`)
    .replace(/(\d)\.(\d)/g, `$1${PLACEHOLDER}$2`)
    .replace(/\b([A-Z])\.(?=\s*[A-Z])/g, `$1${PLACEHOLDER}`);
  const parts = protectedText.match(/[^.!?]+[.!?]+["'’”)\]]*|[^.!?]+$/g) ?? [protectedText];
  return parts
    .map((s) => s.split(PLACEHOLDER).join('.').trim())
    .filter(Boolean);
}
function wcOf(s: string): number {
  return s.split(/\s+/).filter(Boolean).length;
}
function acc(base: string, extra: string[], min = 50): string {
  let out = base;
  for (const s of extra) {
    if (wcOf(out) >= min) break;
    if (!s) continue;
    // Max-guard: skip a sentence that would overshoot the 70-word band
    // when the answer is already close, and try a shorter later one.
    if (wcOf(out) + wcOf(s) > 70 && wcOf(out) >= 42) continue;
    out += ` ${s}`;
  }
  return out;
}

// ─── Birth-date guard (billi merge prep, 2026-10-23) ─────────────────────
// The "Born on …" sentence (direct answer) and the "… was born on …" lead
// (born FAQ) may only be composed when the record carries a COMPLETE,
// cleanly-formed birth date — display form "9 November 1877" or ISO
// "1877-11-09". A record whose birthDate is missing, empty or partial
// (e.g. a bare year) emits NO born line at all: unguarded, an absent date
// renders literally as "Born on undefined". One guard, used by every
// composition site below. Returns the record's original string when the
// date is usable, so records with a clean date render byte-identically.
const BIRTH_MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];
function usableBirthDate(p: NonNullable<Profile>): string | null {
  const raw = typeof p.birthDate === 'string' ? p.birthDate.trim() : '';
  if (!raw) return null;
  const disp = raw.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{3,4})$/);
  if (disp) {
    const day = parseInt(disp[1], 10);
    return day >= 1 && day <= 31 && BIRTH_MONTHS.includes(disp[2].toLowerCase())
      ? (p.birthDate as string)
      : null;
  }
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    const d = new Date(`${raw}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) &&
      d.getUTCFullYear() === Number(iso[1]) &&
      d.getUTCMonth() + 1 === Number(iso[2]) &&
      d.getUTCDate() === Number(iso[3])
      ? (p.birthDate as string)
      : null;
  }
  return null;
}

// ─── Work-year guard (billi, 2026-10-24) ──────────────────────────────
// The works FAQ composes each work as "Title (year) — …". A work whose
// record carries NO year renders by title alone — no parentheses, no
// placeholder: unguarded, an absent year prints literally as
// "Title (undefined)". The year part appears only when the record holds
// a real value: a non-empty string/number, never undefined, null, an
// empty string or the literal text "undefined". One guard for every
// composition site; it returns the record's original string when the
// year is usable, so works WITH a year render byte-identically. (The
// page body's works section needs no guard: FamousWorksSection renders
// its year line only when a year is present — {work.year && …}.)
// ─── Date-grammar guard (S4) ─────────────────────────────────────────
// "… died on …" may only be composed with a COMPLETE date. A year-only
// record renders "died in {year}" / "born in {year}" — never the
// ungrammatical "died on 1948" the template previously emitted for
// rows whose death_date holds a bare year. Returns the full phrase
// ("died on 11 September 1948" / "died in 1948"), or null when the
// stored value is neither a full date nor a clean year, in which case
// the caller omits the claim rather than phrase it wrongly.
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
function lifeDatePhrase(kind: 'born' | 'died', raw?: string | null): string | null {
  const t = typeof raw === 'string' ? raw.trim() : '';
  if (!t) return null;
  if (/^\d{4}$/.test(t)) return `${kind} in ${t}`;
  const disp = t.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (disp && BIRTH_MONTHS.includes(disp[2].toLowerCase())) return `${kind} on ${t}`;
  const iso = t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    const month = MONTH_NAMES[Number(iso[2]) - 1];
    if (month) return `${kind} on ${Number(iso[3])} ${month} ${iso[1]}`;
  }
  return null;
}

// ─── Section-question composer (S5) ──────────────────────────────────
// The FAQ top-up derives a question from each narrative section title.
// Two title shapes are safe:
//   • an epithet of the form "The <noun> of <noun>" ("The Sultan of
//     Swing") → "Why is {name} called the Sultan of Swing?"
//   • a plain noun phrase ("Cricket Career", "Early Life & Education")
//     → "What is {name}'s cricket career?"
// Anything else (verb-led or article-led titles such as "The Qawwali
// Tradition", "After Playing", "Going Global", or titles carrying
// parentheses) is SKIPPED: composing from it produced the broken
// "What is Wasim Akram's the sultan of swing?" — a skipped top-up is
// honest, a broken question is not.
const SECTION_LEAD_STOPWORDS = new Set([
  'after', 'before', 'during', 'beyond', 'against', 'towards', 'under',
]);
function sectionFaqQuestion(name: string, sectionTitle: string): string | null {
  const t = sectionTitle.trim();
  const epithet = t.match(/^The\s+(.+)$/i);
  if (epithet && /\bof\b/i.test(epithet[1])) {
    return `Why is ${name} called the ${epithet[1]}?`;
  }
  if (/^(the|a|an)\b/i.test(t)) return null;
  const words = t.split(/\s+/);
  if (words.length === 0 || words.length > 6) return null;
  if (SECTION_LEAD_STOPWORDS.has(words[0].toLowerCase())) return null;
  if (/ing$/i.test(words[0])) return null; // gerund-led = verb phrase
  if (!/^[A-Z][A-Za-z'’\-]*(?:\s+(?:[A-Z][A-Za-z'’\-]*|of|&|and|in|&))*$/.test(t)) return null;
  return `What is ${name}'s ${t.toLowerCase()}?`;
}

function usableWorkYear(w: { year?: string | number | null }): string | null {
  const y = w.year;
  if (typeof y === 'number') return Number.isFinite(y) ? String(y) : null;
  if (typeof y !== 'string') return null;
  const t = y.trim().toLowerCase();
  return t && t !== 'undefined' && t !== 'null' ? y : null;
}
function formatWorkTitle(w: { title: string; year?: string | number | null }): string {
  const y = usableWorkYear(w);
  return y ? `${w.title} (${y})` : w.title;
}

function buildPersonalityAeo(p: NonNullable<Profile>): { directAnswer: string; faqs: AeoFaq[] } {
  const descSentences = sOf(p.description ?? '');
  const timeline = p.timeline ?? [];
  const achievements = p.achievements ?? [];
  const works = p.works ?? [];
  const quotes = p.quotes ?? [];
  const past = Boolean(p.deathDate);
  const born = usableBirthDate(p);
  const achLine = (i: number) =>
    achievements[i] ? `${achievements[i].title}: ${achievements[i].description}` : '';

  // Direct answer: first summary sentence + birth line + lead
  // achievement. The completeness filler names ONLY the sections this
  // profile actually carries (S3 honesty, same rule as the source
  // line below) instead of always claiming timeline, works and quotes.
  const presentSections = [
    timeline.length > 0 ? 'timeline' : null,
    achievements.length > 0 ? 'achievements' : null,
    works.length > 0 ? 'works' : null,
    quotes.length > 0 ? 'quotes' : null,
  ].filter((s): s is string => s !== null);
  const presentList =
    presentSections.length > 1
      ? `${presentSections.slice(0, -1).join(', ')} and ${presentSections[presentSections.length - 1]}`
      : (presentSections[0] ?? '');
  const directParts = [
    descSentences[0] ?? p.description ?? '',
    ...(born
      ? [`Born on ${born}${past ? `, died ${p.deathDate}` : ''}, a life anchored in ${p.city}, ${p.country}.`]
      : []),
    achLine(0),
  ].filter(Boolean);
  if (wcOf(directParts.join(' ')) < 50) {
    directParts.push(
      presentList
        ? `The ${presentList} on this profile ${presentSections.length > 1 ? 'tell' : 'tells'} the full story of the life.`
        : `This profile gathers the recorded facts of the life.`,
    );
  }
  const directAnswer = directParts.join(' ');

  const bornEntry = timeline.find((t) => /born/i.test(t.title));
  const bornIdx = bornEntry ? timeline.indexOf(bornEntry) : -1;
  const afterBorn = bornIdx >= 0 ? timeline.slice(bornIdx + 1).map((t) => t.description) : timeline.map((t) => t.description);
  const timelineLines = timeline.map((t) => t.description);
  // Filler order: post-birth timeline entries first, the birth entry
  // last (the born answer already carries it), then work lines.
  const timelineFiller = [...afterBorn, ...(bornEntry ? [bornEntry.description] : [])];
  const workLines = works.map((w) => `${formatWorkTitle(w)}: ${w.description}`);

  // ── FAQ de-echo (Batch A9) ────────────────────────────────────────
  // The old composer padded almost every answer with summary
  // sentences: descSentences[1] alone appeared in the Who, famous-for,
  // works, impact and section answers, so one summary sentence (for
  // Khurshid Ahmed Shah, the truncated birth-date caveat) echoed up to
  // four times on one page. Now summary sentences appear only in the
  // Who answer (the direct answer above still restates the first one,
  // as a direct answer is meant to), and every sentence used in an
  // FAQ answer is counted: filler material from the timeline and
  // achievements may support at most two answers, never the same
  // answer twice, and duplicate candidates in one list are deduped.
  // A thin profile's later answers stay shorter rather than echoing.
  const sentenceUse = new Map<string, number>();
  const normSentence = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();
  const isFresh = (unit: string) =>
    unit.trim().length > 0 &&
    sOf(unit).every((s) => (sentenceUse.get(normSentence(s)) ?? 0) < 2);
  const accFresh = (base: string, extra: string[], min = 50): string => {
    const seen = new Set<string>();
    const candidates = extra.filter((unit) => {
      const key = normSentence(unit);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return isFresh(unit);
    });
    return acc(base, candidates, min);
  };
  const faqs: AeoFaq[] = [];
  const pushFaq = (q: string, a: string) => {
    if (!a.trim()) return;
    faqs.push({ q, a });
    for (const s of sOf(a)) {
      const key = normSentence(s);
      sentenceUse.set(key, (sentenceUse.get(key) ?? 0) + 1);
    }
  };

  // Who: the summary itself, padded only with record material that no
  // later answer needs verbatim (a profile line composed from the
  // record's own fields, then the last timeline / achievement lines,
  // which the fresh filter then keeps out of later answers).
  pushFaq(
    `Who ${past ? 'was' : 'is'} ${p.name}?`,
    accFresh(descSentences.join(' '), [
      `${p.name} is profiled here as ${p.title}, connected with ${p.city}, ${p.province}, ${p.country}.`,
      timelineLines[timelineLines.length - 1] ?? '',
      achievements.length > 1 ? achLine(achievements.length - 1) : '',
    ], 55),
  );

  // Born FAQ — guarded by usableBirthDate like the direct answer.
  // Without a usable date, the timeline's own birth entry (when the
  // record carries it) answers a "Where … born?" question with no
  // date claim; with neither, the question is omitted.
  if (born) {
    pushFaq(
      bornEntry ? `When and where was ${p.name} born?` : `When was ${p.name} born?`,
      bornEntry
        ? accFresh(`${p.name} was born on ${born}. ${bornEntry.description}`, afterBorn, 42)
        : accFresh(
            `${p.name} was born on ${born}. A ${p.nationality} figure, ${p.title}, connected with ${p.city}, ${p.country}.`,
            afterBorn,
            42,
          ),
    );
  } else if (bornEntry) {
    pushFaq(`Where was ${p.name} born?`, accFresh(bornEntry.description, afterBorn, 42));
  }

  pushFaq(
    `What is ${p.name} famous for?`,
    accFresh(achLine(0), [achLine(1), achLine(2), achLine(3), ...timelineFiller], 42),
  );

  if (works.length > 0) {
    pushFaq(
      `What are ${p.name}'s best-known works?`,
      accFresh(
        works
          .slice(0, 3)
          .map((w) => `${formatWorkTitle(w)}: ${w.description}`)
          .join(' '),
        [`The works section of this profile lists ${works.length} works in full, each with its year and a note on why it matters.`],
      ),
    );
  }
  const deathPhrase = lifeDatePhrase('died', p.deathDate);
  if (past && deathPhrase) {
    pushFaq(
      `When did ${p.name} die?`,
      accFresh(`${p.name} ${deathPhrase}.`, [
        timelineLines[timelineLines.length - 1] ?? '',
        timelineLines[timelineLines.length - 2] ?? '',
        ...workLines,
        ...timelineFiller,
      ]),
    );
  }
  // Fix 2 (billi audit): the quote question was living-profiles-only; a
  // deceased profile with recorded quotes gets it too — it is a bank
  // question (Q4) and the record carries the data for every live profile.
  if (quotes.length > 0) {
    // S6: a stored context that already ends with a full stop must not
    // gain a second one from the composer's own appended period.
    const quoteContext = quotes[0].context?.replace(/[\s.]+$/, '');
    pushFaq(
      `What is a famous quote by ${p.name}?`,
      accFresh(`"${quotes[0].text}"${quoteContext ? `: ${quoteContext}.` : ''}`, [
        `More of ${p.name}'s words are collected in the Famous Quotes section of this profile, alongside the ${presentList} that made the name.`,
        quotes[1] ? `Also widely quoted: "${quotes[1].text}"` : '',
      ]),
    );
  }
  // Bank Q6 (impact areas) — gated on the record carrying at least two
  // achievements; composed from the achievement titles + their own text.
  if (achievements.length >= 2) {
    pushFaq(
      `What are the key areas of ${p.name}'s impact?`,
      accFresh(
        `Two key areas of ${p.name}'s impact are ${achievements[0].title.toLowerCase()} and ${achievements[1].title.toLowerCase()}.`,
        [achLine(2), achLine(3), ...workLines, ...timelineFiller],
      ),
    );
  }
  // Top-up to the bank count (7): if the structured fields above still
  // leave the block short, FAQs are derived from the profile's own
  // narrative sections, one per section, until the count is reached.
  // (For Imran Khan this yields the bank's verbatim-mined "What is Imran
  // Khan's cricket career like?" from his "Cricket Career" section.)
  for (const section of p.descriptionSections ?? []) {
    if (faqs.length >= 7) break;
    const q = sectionFaqQuestion(p.name, section.title);
    if (!q) continue;
    pushFaq(q, accFresh(sOf(section.content).join(' '), []));
  }
  return { directAnswer, faqs };
}

// ─── A7 (final30): keyword sections ─────────────────────────────────────
// One block per targeted slug; every answer is 50–70 words (verified by
// script at build time) and uses only that profile's own record. The
// Faiz Lenin Peace Prize year is deliberately NOT stated: the record
// itself carries two different years (timeline 1979, achievement 1962).
function A7KeywordSections({ slug }: { slug: string }) {
  const qa = (q: string, a: string) => (
    <div key={q} className="mb-6">
      <h3 className="text-xl font-bold text-white mb-2">{q}</h3>
      <p className="text-gray-300 leading-relaxed text-sm">{a}</p>
    </div>
  );
  const h2 = (t: string) => (
    <h2 className="text-2xl font-bold text-white mb-4 mt-8">{t}</h2>
  );
  if (slug === 'nusrat-fateh-ali-khan') {
    return (
      <div>
        {h2('Nusrat Fateh Ali Khan Songs')}
        {qa(
          "What are Nusrat Fateh Ali Khan's most famous songs?",
          "Nusrat Fateh Ali Khan's best-known songs on this profile are Allah Hoo, a signature traditional qawwali in praise of God, and Dama Dam Mast Qalandar, a devotional song honouring Lal Shahbaz Qalandar and a staple of his concerts. His albums here include Mustt Mustt from 1990, Night Song from 1996 and Shahen-Shah, and his record lists more than 125 qawwali albums.",
        )}
        {qa(
          'What kind of music did Nusrat Fateh Ali Khan sing?',
          "Nusrat Fateh Ali Khan sang qawwali, the Sufi devotional music his family had sung for generations in Faisalabad. He sang mainly in Urdu and Punjabi, and occasionally in Persian, building a style of extraordinary range, stamina and improvisation. From the 1980s he carried qawwali to more than 40 countries, recording for Peter Gabriel's Real World label.",
        )}
      </div>
    );
  }
  if (slug === 'faiz-ahmed-faiz') {
    return (
      <div>
        {h2('Faiz Ahmed Faiz Poetry')}
        {qa(
          "What is Faiz Ahmed Faiz's most famous poetry?",
          "Faiz Ahmed Faiz's poetry on this profile begins with Naqsh-e-Faryadi, his first major collection from 1941, blending love and social conscience. Nuskha Haye Wafa collects his poetry as a kulliyat, and Mujh Se Pehli Si Mohabbat is his most quoted poem, turning from private love to public sorrow. His poem Bol, opening with 'Bol ke lab azaad hain tere', is quoted here too.",
        )}
        {qa(
          'What did Faiz Ahmed Faiz write about?',
          "Faiz Ahmed Faiz fused romance and revolution in Urdu poetry, and his ghazals and nazms made political longing singable across South Asia. He was the first editor of the Pakistan Times in Lahore, a trade unionist and an exile, and he spent his last years in Lahore, where he died in 1984. His verse remains part of the city's air, and he received the Lenin Peace Prize.",
        )}
      </div>
    );
  }
  if (slug === 'allama-iqbal') {
    return (
      <div>
        {h2('Allama Iqbal Poetry')}
        {qa(
          "What is Allama Iqbal's most famous poetry?",
          "Allama Iqbal's poetry on this profile spans Urdu and Persian. Asrar-e-Khudi, from 1915, is his landmark Persian poem on the philosophy of the self. Bang-e-Dra, from 1924, is his first Urdu collection, spanning three phases of his life. Bal-e-Jibril, from 1935, is considered his most mature Urdu poetry, and Javid Nama, from 1932, is a Persian epic inspired by Dante's Divine Comedy.",
        )}
        {h2('Allama Iqbal Biography')}
        {qa(
          'Who was Allama Iqbal?',
          "Allama Iqbal, born in Sialkot in 1877, was one of the most significant Muslim poets and philosophers of the 20th century. He studied at Government College Lahore, then at Cambridge and Munich, earning his doctorate in philosophy. His 1930 Allahabad Address envisioned a separate Muslim state, and he died in Lahore in 1938, where his mausoleum stands at the Badshahi Mosque entrance.",
        )}
      </div>
    );
  }
  if (slug === 'wasim-akram') {
    return (
      <div>
        {h2('Wasim Akram Biography')}
        {qa(
          'Who is Wasim Akram?',
          "Wasim Akram, born in Lahore on 3 June 1966, is Pakistan's Sultan of Swing, a left-arm fast bowler who could swing the new ball both ways and make the old ball reverse. He took 916 international wickets, starred in Pakistan's 1992 World Cup final win over England at Melbourne, and was inducted into the ICC Cricket Hall of Fame in 2009.",
        )}
        {qa(
          'How many wickets did Wasim Akram take?',
          "Wasim Akram took 916 international wickets: 414 wickets in 104 Tests and 502 in 356 one-day internationals, becoming the first bowler to reach 500 ODI wickets. His second Test brought 10 wickets in the match, and his 1992 World Cup final figures of 3 for 49, with a quick 33 with the bat, earned him man of the match.",
        )}
      </div>
    );
  }
  return null;
}

export default async function PersonalityPage({ params }: PageProps) {
  const { slug } = await params;
  const p = await getPersonalityBySlug(slug);
  if (!p) notFound();
  // Server-rendered related section (template Section 10): fetched in
  // the server component so the links are in the raw HTML.
  const related = await getRelatedPersonalities(p);

  // ── Schema (SEO completion, Batch 4 Item 1): Person, built ONLY from
  // the profile record. Dates are stored as text ("9 November 1877");
  // they are converted to ISO only when they parse cleanly, otherwise
  // the property is omitted — never guessed.
  const MONTH_NUM: Record<string, string> = {
    january: '01', february: '02', march: '03', april: '04', may: '05', june: '06',
    july: '07', august: '08', september: '09', october: '10', november: '11', december: '12',
  };
  const toISODate = (s?: string): string | undefined => {
    if (!s) return undefined;
    const m = s.trim().match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
    if (!m) return undefined;
    const mon = MONTH_NUM[m[2].toLowerCase()];
    return mon ? `${m[3]}-${mon}-${m[1].padStart(2, '0')}` : undefined;
  };
  const birthISO = toISODate(p.birthDate);
  const deathISO = toISODate(p.deathDate);
  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.name,
    jobTitle: p.title,
    description: p.description,
    url: `https://worldcityhub.com/personalities/${p.slug}`,
    ...(p.imageUrl ? { image: p.imageUrl } : {}),
    ...(birthISO ? { birthDate: birthISO } : {}),
    ...(deathISO ? { deathDate: deathISO } : {}),
    nationality: { '@type': 'Country', name: p.country },
    homeLocation: { '@type': 'Place', name: `${p.city}, ${p.country}` },
    ...(p.wikiUrl ? { sameAs: [p.wikiUrl] } : {}),
  };

  // Batch 4 Item 2: AEO answer layer data (from this profile's own record).
  const { directAnswer: personalityDirectAnswer, faqs: personalityFaqs } = buildPersonalityAeo(p);
  // S3: the completeness claim names ONLY the sections this profile
  // actually carries — a profile without works or quotes must not
  // claim them in its source line.
  const presentSections = [
    p.timeline.length > 0 ? 'timeline' : null,
    p.achievements.length > 0 ? 'achievements' : null,
    p.works.length > 0 ? 'works' : null,
    p.quotes.length > 0 ? 'quotes' : null,
  ].filter((s): s is string => s !== null);
  const presentList =
    presentSections.length > 1
      ? `${presentSections.slice(0, -1).join(', ')} and ${presentSections[presentSections.length - 1]}`
      : (presentSections[0] ?? '');
  const personalityAeoSource = `Profile facts: WorldCityHub personalities dataset${p.wikiUrl ? ' · Wikipedia article linked on this page' : ''}${presentList ? ` · On this profile: ${presentList}` : ''}`;

  // ── Dead-link guard (Batch A3) ────────────────────────────────────
  // Only BUILT_CITIES prerender; a profile whose city is not built
  // (Sukkur, Mardan, Bahawalpur, Abbottabad, Sargodha, Mingora, Jhang)
  // previously linked its breadcrumb, back link, connected badge and
  // related "see all" to a 404 city URL. Unbuilt city: breadcrumb and
  // back link go to the built province page instead, the connected
  // badge names the city as plain text, and "see all" falls back to
  // the /personalities hub. Built city: links unchanged.
  const cityBuilt = BUILT_CITIES.some(
    (c) => c.country === p.countrySlug && c.province === p.provinceSlug && c.city === p.citySlug,
  );
  const provinceBuilt = BUILT_PROVINCES.some(
    (pr) => pr.country === p.countrySlug && pr.province === p.provinceSlug,
  );
  const countryBuilt = (BUILT_COUNTRIES as readonly string[]).includes(p.countrySlug);
  const cityHref = `/${p.countrySlug}/${p.provinceSlug}/${p.citySlug}`;
  const provinceHref = `/${p.countrySlug}/${p.provinceSlug}`;
  const backHref = cityBuilt ? cityHref : provinceBuilt ? provinceHref : countryBuilt ? `/${p.countrySlug}` : '/personalities';
  const backLabel = cityBuilt ? p.city : provinceBuilt ? p.province : countryBuilt ? p.country : 'Personalities';

  return (
    <div style={{ backgroundColor: "#0a0f1e", minHeight: "100vh", position: "relative" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      {/* No flag-symbol watermark layer (20 Dec visual check: the
          crescent sat behind the hero text). Plain ground only. */}

      {/* Breadcrumb */}
      <div style={{ backgroundColor: "rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.08)" }} className="px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center gap-2 text-sm text-gray-500 flex-wrap">
          <Link href="/" className="hover:text-gray-700">Home</Link>
          <span>/</span>
          {countryBuilt ? (
            <Link href={`/${p.countrySlug}`} className="hover:text-gray-700">{p.country}</Link>
          ) : (
            <span>{p.country}</span>
          )}
          <span>/</span>
          {cityBuilt ? (
            <Link href={cityHref} className="hover:text-gray-700">{p.city}</Link>
          ) : provinceBuilt ? (
            <Link href={provinceHref} className="hover:text-gray-700">{p.province}</Link>
          ) : (
            <span>{p.city}</span>
          )}
          <span>/</span>
          <span className="text-gray-100 font-medium">{p.name}</span>
        </div>
      </div>

      {/* Hero */}
      <div style={{ background: `linear-gradient(135deg, ${p.primaryColor} 0%, ${p.primaryColor}bb 100%)` }} className="py-10 px-4">
        <div className="max-w-5xl mx-auto">
          <Link href={backHref}
            className="inline-flex items-center gap-1 text-white/70 hover:text-white text-sm mb-6 transition">
            <ArrowLeft size={14} /> Back to {backLabel}
          </Link>
          <PersonalityHero
            name={p.name}
            title={p.title}
            imageUrl={p.imageUrl}
            imageCredit={p.imageCredit}
            imageLicence={p.imageLicence}
            imagePositionClass={personalityImagePosition(p.slug)}
            birthDate={p.birthDate}
            deathDate={p.deathDate}
            nationality={p.nationality}
            description={p.description}
          />
        </div>
      </div>

      {/* City connection badge */}
      <div className="max-w-5xl mx-auto px-4 -mt-4 mb-6">
        <div style={{ backgroundColor: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }} className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm">
          <MapPin size={14} className="text-emerald-300" />
          <span className="text-gray-300">Connected to</span>
          {cityBuilt ? (
            <Link href={cityHref}
              className="font-semibold text-emerald-300 hover:underline">
              {p.city}, {p.country}
            </Link>
          ) : (
            <span className="font-semibold text-emerald-300">
              {p.city}, {p.province}, {p.country}
            </span>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-5xl mx-auto px-4 pb-16">

        {/* Batch 4 Item 2: direct-answer block, first block under the hero/heading */}
        <div className="mb-8">
          <DirectAnswer answer={personalityDirectAnswer} source={personalityAeoSource} />
        </div>

        {/* Description sections */}
        <PersonalityDescription sections={p.descriptionSections} />

        {/* A7 (final30): keyword sections for exactly four profiles.
            H2 = the brief's keyword phrasing; H3 = AEO questions, each
            answered in 50–70 words composed ONLY from this profile's
            own record (description, timeline, works, achievements,
            descriptionSections) — no new facts, no invented titles.
            Imran Khan is deliberately NOT targeted (reserve keyword). */}
        <A7KeywordSections slug={p.slug} />

        {/* Timeline */}
        {p.timeline.length > 0 && (
          <div>
            <p className="text-gray-300 leading-relaxed text-sm mt-8 mb-4">
              {generateTimelineParagraph(p.name, p.city)}
            </p>
            <LifeTimeline events={p.timeline} />
            <p className="text-gray-400 leading-relaxed text-sm mt-4">
              {generateTimelineAfter(p.name, p.city)}
            </p>
          </div>
        )}

        {/* Achievements */}
        {p.achievements.length > 0 && (
          <div>
            <p className="text-gray-300 leading-relaxed text-sm mt-8 mb-4">
              {generateAchievementsParagraph(p.name)}
            </p>
            <AchievementsSection achievements={p.achievements} />
            <p className="text-gray-400 leading-relaxed text-sm mt-4">
              {generateAchievementsAfter(p.name)}
            </p>
          </div>
        )}

        {/* Famous Works */}
        {p.works.length > 0 && (
          <div>
            <p className="text-gray-300 leading-relaxed text-sm mt-8 mb-4">
              {generateWorksParagraph(p.name)}
            </p>
            <FamousWorksSection works={p.works} />
            {p.amazonSearch && (
              <div className="mt-3 flex justify-center">
                <a href={p.amazonSearch} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-medium shadow hover:opacity-90 transition"
                  style={{ backgroundColor: '#FF9900' }}>
                  <BookOpen size={15} /> Buy Books on Amazon
                </a>
              </div>
            )}
            <p className="text-gray-400 leading-relaxed text-sm mt-4">
              {generateWorksAfter(p.name)}
            </p>
          </div>
        )}

        {/* Famous Quotes */}
        {p.quotes.length > 0 && (
          <div>
            <p className="text-gray-300 leading-relaxed text-sm mt-8 mb-4">
              {generateQuotesParagraph(p.name)}
            </p>
            <FamousQuotesSection quotes={p.quotes} />
            <p className="text-gray-400 leading-relaxed text-sm mt-4">
              {generateQuotesAfter(p.name)}
            </p>
          </div>
        )}

        {/* Related personalities (template Section 10) — omitted entirely
            when the pool yields no related profile (never an empty shell).
            "See All" goes to the city page's #personalities listing when
            the city is built; for an unbuilt city (Batch A3 dead-link
            guard) it goes to the /personalities hub, which indexes every
            profile across all cities. */}
        <RelatedPersonalitiesSection
          profiles={related}
          city={p.city}
          cityHref={cityBuilt ? cityHref : null}
        />

        {/* External links */}
        {p.wikiUrl && (
          <div style={{ backgroundColor: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)" }} className="mt-10 p-4 rounded-2xl flex items-center justify-between">
            <div>
              <p className="font-semibold text-gray-100 text-sm">Learn More</p>
              <p className="text-xs text-gray-500 mt-0.5">External sources for deeper reading</p>
            </div>
            <a href={p.wikiUrl} target="_blank" rel="noopener noreferrer"
              style={{ border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.7)" }} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition hover:opacity-80">
              Wikipedia <ExternalLink size={13} />
            </a>
          </div>
        )}

        {/* Batch 4 Item 2: FAQ block + FAQPage schema (this template had none before) */}
        <div className="mt-12">
          <FaqBlock faqs={personalityFaqs} source={personalityAeoSource} emitSchema />
        </div>

        <PersonalityBreadcrumb name={p.name} birthYear={p.birthDate?.split(' ').pop()} />
      </div>
    </div>
  );
}
