import type { Metadata } from 'next';
import HubShell, { HubSection, prose } from '@/components/research/HubShell';
import { GoldLive, type MetalInitial } from '@/components/research/LiveHubs';
import {
  getGoldPkr,
  getUsdPkrRate,
  SARAPA_BAKED,
  NISAB_GOLD_TOLA,
  NISAB_GOLD_GRAMS,
  NISAB_SILVER_TOLA,
} from '@/lib/gold';
import { HUB_CITIES, fmtPkr } from '@/lib/data/pakistan-hubs';
import type { AeoFaq } from '@/components/aeo/AnswerLayer';
import Link from 'next/link';

// Gold rate in Pakistan hub (research-add, 20 Dec 2026). 96 WIN
// keywords from the 30 Nov 2026 sheet plus the city gold clusters.
// Headline honesty (Batch A6, 22 Dec 2026): the headline figure is
// the baked, dated APGJSA sarafa rate (SARAPA_BAKED in
// src/lib/gold.ts). The gold-api XAU spot conversion is shown as a
// second, labelled line and drives the live tables below; it ran
// about 2.2% below sarafa on 20 Dec 2026, so it must never be
// presented as the Pakistan sarafa rate itself.

const PATH = '/pakistan/gold-rate';
const TITLE = 'Gold Rate in Pakistan Today | WorldCityHub';
const DESCRIPTION =
  'Gold rate in Pakistan today: APGJSA sarafa rate per tola and per gram in PKR, dated, plus the live international spot conversion and 22K/18K prices.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `https://worldcityhub.com${PATH}` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `https://worldcityhub.com${PATH}`,
    siteName: 'WorldCityHub',
    type: 'website',
  },
};

export default async function Page() {
  // Bake the FX rate beside the spot (like the silver page does) so
  // the source line can print the actual conversion number instead
  // of a blank: "converted at PKR per US dollar" (20 Dec check).
  const [gold, fx] = await Promise.all([
    getGoldPkr().catch(() => null),
    getUsdPkrRate().catch(() => null),
  ]);
  const initial: MetalInitial = {
    perGram: gold?.perGram ?? null,
    perTola: gold?.perTola ?? null,
    fx,
    asOf: gold?.updatedAt ?? null,
  };
  const perTola = gold ? fmtPkr(gold.perTola) : null;
  const perGram = gold ? fmtPkr(gold.perGram) : null;
  // Sarafa headline figures (baked, dated). Karat rows derive from
  // the sarafa 24K rate by purity, the same way the bulletin quotes
  // them (22K per tola = 22/24 of 24K).
  const sarafaTola = fmtPkr(SARAPA_BAKED.gold24kPerTola);
  const sarafa10g = fmtPkr(SARAPA_BAKED.gold24kPer10g);
  const sarafaGram = fmtPkr(SARAPA_BAKED.gold24kPer10g / 10);
  const k22Tola = fmtPkr(SARAPA_BAKED.gold24kPerTola * (22 / 24));
  const k18Gram = fmtPkr((SARAPA_BAKED.gold24kPer10g / 10) * (18 / 24));
  const nisabGoldValue = fmtPkr(SARAPA_BAKED.gold24kPerTola * NISAB_GOLD_TOLA);

  const faqs: AeoFaq[] = [
    {
      q: 'What is the gold rate in Pakistan today?',
      a: `The APGJSA sarafa rate for 24 karat gold in Pakistan is PKR ${sarafaTola} per tola and PKR ${sarafa10g} per 10 grams (about PKR ${sarafaGram} per gram), announced on ${SARAPA_BAKED.dateLabel}, the latest bulletin when this page was updated.${perTola ? ` For comparison, the international spot price converted into rupees is PKR ${perTola} per tola; that spot conversion usually sits below the sarafa rate and is not the rate jewellers quote.` : ''} Confirm the day's rate with your jeweller before buying.`,
    },
    {
      q: 'What is 22 carat gold price in Pakistan today per tola?',
      a: `22 carat gold price in Pakistan is PKR ${k22Tola} per tola on the ${SARAPA_BAKED.dateLabel} APGJSA sarafa rate, which is 22/24 of the 24 karat rate of PKR ${sarafaTola} per tola. Most jewellery in Pakistan is 22K or 21K. The live table above lists 24, 22, 21, 20 and 18 karat from the international spot conversion, labelled as such, so its figures differ slightly from the sarafa bulletin.`,
    },
    {
      q: 'What is 18 carat gold price in Pakistan?',
      a: `18 carat gold price in Pakistan is about PKR ${k18Gram} per gram on the ${SARAPA_BAKED.dateLabel} APGJSA sarafa rate, which is 18/24 of the 24 karat rate. 18K gold is common in lighter and white gold jewellery because the alloy is harder. White gold price in Pakistan follows the same 18K metal value, with the retail price set by design and making charges.`,
    },
    {
      q: 'How much is a gold ring, chain or earrings in Pakistan?',
      a: `A gold ring, chain, bracelet, earrings, tops or nose pin in Pakistan is priced by its weight and karat, plus making charges. At the ${SARAPA_BAKED.dateLabel} sarafa rate of about PKR ${sarafaGram} per gram for 24K, a 2 gram gold ring carries about PKR ${fmtPkr((SARAPA_BAKED.gold24kPer10g / 10) * 2)} of metal value before making charges, and a 1 gram gold nose ring about PKR ${sarafaGram}. The weight table above, from the live spot conversion, covers 1 gram to 10 tola.`,
    },
    {
      q: 'Is the gold rate different in Lahore, Karachi and other cities?',
      a: 'The APGJSA sarafa rate is one national announced rate, so the starting rate is the same in Lahore, Karachi, Islamabad, Peshawar, Multan and Faisalabad. The city pages linked below carry the live international spot conversion for each city, labelled as spot, not as a separate city sarafa quote. Jewellers\u2019 retail prices for finished pieces can still differ from shop to shop and city to city.',
    },
    {
      q: 'What is the zakat nisab for gold in Pakistan?',
      a: `The gold nisab is ${NISAB_GOLD_TOLA} tola, which is ${NISAB_GOLD_GRAMS} grams of gold. At the ${SARAPA_BAKED.dateLabel} APGJSA sarafa rate of PKR ${sarafaTola} per tola, that nisab is worth about PKR ${nisabGoldValue}. The silver nisab used on this site is ${NISAB_SILVER_TOLA} tola of silver; the silver page shows its value at the sarafa silver rate.`,
    },
    {
      q: 'Is there a Pakistan gold rate app?',
      a: 'WorldCityHub does not publish a gold rate app. This page does the same job in the browser: the dated APGJSA sarafa rate per tola and per gram as the headline, with the live international spot conversion below it, by karat and by weight, each labelled with its source. Bookmark it for the daily rate, and use the city pages for your own city\u2019s spot figure.',
    },
  ];

  return (
    <HubShell
      name="Gold Rate in Pakistan"
      path={PATH}
      description={DESCRIPTION}
      eyebrow="Pakistan · Gold rate"
      h1="Gold Rate in Pakistan Today"
      directAnswer={`The gold rate in Pakistan is PKR ${sarafaTola} per tola for 24 karat gold (PKR ${sarafa10g} per 10 grams), the APGJSA sarafa rate announced on ${SARAPA_BAKED.dateLabel}.${perTola ? ` The international spot price converted into rupees, shown below as a second line, is PKR ${perTola} per tola and usually sits below the sarafa rate jewellers quote.` : ''}`}
      directSource={`Headline source: ${SARAPA_BAKED.source}. Spot line: gold-api.com XAU spot converted at the ExchangeRate-API open USD/PKR rate, refreshed live in your browser. Jeweller retail prices may differ; confirm the day's rate before buying.`}
      faqs={faqs}
      faqSource={`Sources: APGJSA sarafa bulletin of ${SARAPA_BAKED.dateLabel} for headline and karat figures; gold-api.com XAU spot and ExchangeRate-API open endpoint for the labelled spot conversion. One tola = 11.6638 grams, one masha = 0.972 gram. Jewellery adds making charges over metal value.`}
    >
      <HubSection title="Gold rate in Pakistan: sarafa headline, live spot below">
        <div className="rounded-2xl border border-amber-400/40 bg-amber-400/10 px-5 py-4">
          <p className="text-lg font-semibold text-gray-100">
            APGJSA sarafa rate, {SARAPA_BAKED.dateLabel}: PKR {sarafaTola} per tola (24K) · PKR{' '}
            {sarafa10g} per 10 grams · about PKR {sarafaGram} per gram
          </p>
          <p className="mt-1 text-sm text-gray-300">
            Source: {SARAPA_BAKED.source}. This announced sarafa rate is the headline Pakistan
            rate on this page. It is updated when a new APGJSA bulletin is announced, and the
            date above always shows which bulletin the figure comes from.
          </p>
          <p className="mt-2 text-sm text-gray-300">
            <strong className="text-gray-100">Second line, international spot converted:</strong>{' '}
            {perTola
              ? `PKR ${perTola} per tola · PKR ${perGram} per gram, from the world XAU spot at today's dollar rate, refreshed live in your browser in the table below.`
              : 'the live spot table below refreshes in your browser from the world XAU spot.'}{' '}
            The spot conversion usually sits below the sarafa rate, because the sarafa price
            carries local premium and market costs. Do not read the spot figure as the rate a
            jeweller will quote; confirm the day&apos;s sarafa rate before buying.
          </p>
          <p className="mt-2 text-sm text-gray-300">
            Zakat nisab: {NISAB_GOLD_TOLA} tola ({NISAB_GOLD_GRAMS}g) of gold, worth about PKR{' '}
            {nisabGoldValue} at this sarafa rate. The silver nisab is {NISAB_SILVER_TOLA} tola.
          </p>
        </div>
        <p className="mt-5 text-sm font-semibold uppercase tracking-wide text-gray-400">
          Live international spot conversion (not the sarafa rate)
        </p>
        <div className="mt-2">
          <GoldLive initial={initial} />
        </div>
        <p className={`mt-4 ${prose}`}>
          پاکستان میں آج سونے کی قیمت: aaj ka sone ka rate, today&apos;s gold price in Pakistan,
          is announced once a day by the sarafa association, and that dated bulletin is the
          headline above. The world gold spot in dollars moves through the day, so the spot
          conversion below refreshes live in your browser and shows its source and time; it is
          a reference line, not a second Pakistan rate. For the metal beside it, chandi ka rate,
          see the{' '}
          <Link href="/pakistan/silver-rate" className="text-cyan-300 underline">
            silver rate in Pakistan today
          </Link>
          .
        </p>
      </HubSection>

      <HubSection title="Gold rate in Pakistan by city">
        <p className={prose}>
          The APGJSA sarafa rate is one national rate, so Lahore, Karachi, Islamabad, Peshawar,
          Multan, Faisalabad and Rawalpindi all start from the same announced figure above.
          Each city page carries the live international spot conversion, karat table and
          30-day price history from the same spot feed, labelled as spot. Gujranwala, Sialkot
          and Sargodha follow the same national sarafa rate on this page until their city pages
          are published.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {HUB_CITIES.filter((c) => c.ratesPath).map((c) => (
            <li key={c.slug}>
              <Link
                href={c.ratesPath as string}
                className="block rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-cyan-300 hover:border-amber-400"
              >
                Gold price in {c.name} today
              </Link>
            </li>
          ))}
        </ul>
      </HubSection>

      <HubSection title="Jewellery, coins and gold by weight">
        <p className={prose}>
          A gold ring price in Pakistan, a gold chain, bracelet, earrings, tops or nose pin: all
          are weight times karat rate, plus making charges. The weight table above, from the
          live spot conversion, gives the metal value for 1 gram, 2 gram, 2.5 gram, 3 gram and
          5 gram pieces, 1 masha, and 1, 5 and 10 tola, so you can check a quote before the
          making charges are added; a jeweller&apos;s quote starts from the sarafa rate instead,
          so expect it to sit above the spot table. A gold
          biscuit or gold coin is priced close to its weight value with a small dealer premium,
          and gold leaf is sold by the sheet for decoration, priced by size rather than the tola
          rate. White gold is usually 18K alloyed with white metals, so its metal value follows
          the 18 karat row.
        </p>
        <p className={`mt-3 ${prose}`}>
          The dollar behind the rate is on the{' '}
          <Link href="/pakistan/usd-to-pkr" className="text-cyan-300 underline">
            USD to PKR converter
          </Link>
          , and the world picture, with gold price history, is on{' '}
          <Link href="/rates" className="text-cyan-300 underline">
            world rates
          </Link>
          .
        </p>
      </HubSection>
    </HubShell>
  );
}
