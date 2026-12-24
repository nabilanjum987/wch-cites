import type { Metadata } from 'next';
import HubShell, { HubSection, prose } from '@/components/research/HubShell';
import { SilverLive, type MetalInitial } from '@/components/research/LiveHubs';
import { fetchSilverRates } from '@/lib/apis/rates';
import {
  getUsdPkrRate,
  SARAPA_BAKED,
  NISAB_GOLD_TOLA,
  NISAB_GOLD_GRAMS,
  NISAB_SILVER_TOLA,
} from '@/lib/gold';
import { fmtPkr } from '@/lib/data/pakistan-hubs';
import type { AeoFaq } from '@/components/aeo/AnswerLayer';
import Link from 'next/link';

// Silver rate in Pakistan (research-add, 20 Dec 2026). 40 WIN
// keywords from the 30 Nov 2026 sheet, headed by silver rate in
// pakistan (165K). Headline honesty (Batch A6, 22 Dec 2026): the
// headline is the baked, dated APGJSA sarafa silver rate
// (SARAPA_BAKED in src/lib/gold.ts); the gold-api XAG spot
// conversion is a second, labelled line driving the live table.

const PATH = '/pakistan/silver-rate';
const TITLE = 'Silver Rate in Pakistan Today | WorldCityHub';
const DESCRIPTION =
  'Silver rate in Pakistan today: APGJSA sarafa rate per tola and per gram in PKR, dated, plus the live XAG spot conversion, 1 kg and 925 prices.';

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
  const fx = await getUsdPkrRate().catch(() => null);
  const silver = fx ? await fetchSilverRates(fx, 'PKR', 'PKR').catch(() => null) : null;
  const initial: MetalInitial = {
    perGram: silver?.per_gram ?? null,
    perTola: silver?.per_tola ?? null,
    fx,
    asOf: silver?.last_updated ?? null,
  };
  const perTola = silver ? fmtPkr(silver.per_tola) : null;
  const perGram = silver ? fmtPkr(silver.per_gram, 2) : null;
  // Sarafa headline figures (baked, dated); weights derive from the
  // announced per-tola rate at 1 tola = 11.6638g.
  const sarafaTola = fmtPkr(SARAPA_BAKED.silverPerTola);
  const sarafa10g = fmtPkr(SARAPA_BAKED.silverPer10g);
  const sarafaGram = fmtPkr(SARAPA_BAKED.silverPer10g / 10, 2);
  const sarafaKg = fmtPkr((SARAPA_BAKED.silverPerTola / 11.6638) * 1000);
  const sarafa925Gram = fmtPkr((SARAPA_BAKED.silverPer10g / 10) * 0.925, 2);
  const nisabSilverValue = fmtPkr(SARAPA_BAKED.silverPerTola * NISAB_SILVER_TOLA);

  const faqs: AeoFaq[] = [
    {
      q: 'What is the silver rate in Pakistan today?',
      a: `The APGJSA sarafa rate for silver in Pakistan is PKR ${sarafaTola} per tola and PKR ${sarafa10g} per 10 grams (about PKR ${sarafaGram} per gram), announced on ${SARAPA_BAKED.dateLabel}, the latest bulletin when this page was updated.${perTola ? ` For comparison, the international XAG spot converted into rupees is PKR ${perTola} per tola; that spot conversion usually sits below the sarafa rate and is not the rate jewellers quote.` : ''} Confirm the day's rate with your jeweller before buying.`,
    },
    {
      q: 'What is 1 tola silver price in Pakistan today?',
      a: `1 tola silver price in Pakistan is PKR ${sarafaTola} on the ${SARAPA_BAKED.dateLabel} APGJSA sarafa rate. One tola is 11.6638 grams, the traditional weight for precious metal in Pakistan. Jewellers add making charges on finished pieces, so a silver ring or chain costs more than its metal weight alone. The live table above shows the international spot conversion, labelled as spot.`,
    },
    {
      q: 'What is 1 kg silver price in Pakistan?',
      a: `1 kg silver price in Pakistan is about PKR ${sarafaKg} at the ${SARAPA_BAKED.dateLabel} sarafa rate of PKR ${sarafaTola} per tola. A 1 kilo silver bar or biscuit is priced by weight like this, though dealers may add a small premium for bars and coins. The weight table above, from the live spot conversion, also lists 10 tola and ${NISAB_SILVER_TOLA} tola, the zakat nisab weight for silver.`,
    },
    {
      q: 'What is 925 silver price in Pakistan?',
      a: `925 silver, or sterling silver, is 92.5 percent pure, so its metal value per gram in Pakistan is about PKR ${sarafa925Gram} at the ${SARAPA_BAKED.dateLabel} sarafa rate, derived from the pure silver rate of about PKR ${sarafaGram} per gram. Italian silver and finished jewellery are usually 925, and the retail price adds design and making charges over this metal value.`,
    },
    {
      q: 'What is the zakat nisab for silver in Pakistan?',
      a: `The silver nisab is ${NISAB_SILVER_TOLA} tola of silver. At the ${SARAPA_BAKED.dateLabel} APGJSA sarafa rate of PKR ${sarafaTola} per tola, that nisab is worth PKR ${nisabSilverValue}. The gold nisab used on this site is ${NISAB_GOLD_TOLA} tola, which is ${NISAB_GOLD_GRAMS} grams of gold; the gold page shows its value at the sarafa gold rate.`,
    },
    {
      q: 'Why does the silver rate in Pakistan change every day?',
      a: 'The silver rate in Pakistan changes because two prices move at once: the world silver spot price in dollars, and the rupee against the dollar. The sarafa association announces a new rate from those moves, and local demand, import costs and jeweller margins then shape the retail price you are quoted in the bazaar, which can differ from both the announced rate and the spot conversion shown here.',
    },
    {
      q: 'Is silver a good investment in Pakistan?',
      a: 'Silver is bought in Pakistan both as jewellery and as bars and coins for saving, and its price per tola is far lower than gold, which makes small purchases easier. It is also more volatile than gold, and retail spreads on jewellery can be wide. This page shows the dated sarafa rate, the live spot conversion and the weights so you can compare quotes; it does not give investment advice.',
    },
  ];

  return (
    <HubShell
      name="Silver Rate in Pakistan"
      path={PATH}
      description={DESCRIPTION}
      eyebrow="Pakistan · Silver rate"
      h1="Silver Rate in Pakistan Today"
      directAnswer={`The silver rate in Pakistan is PKR ${sarafaTola} per tola (PKR ${sarafa10g} per 10 grams, about PKR ${sarafaKg} per kilogram), the APGJSA sarafa rate announced on ${SARAPA_BAKED.dateLabel}.${perTola ? ` The international XAG spot converted into rupees, shown below as a second line, is PKR ${perTola} per tola and usually sits below the sarafa rate.` : ''}`}
      directSource={`Headline source: ${SARAPA_BAKED.source}. Spot line: gold-api.com XAG spot converted at the ExchangeRate-API open USD/PKR rate, refreshed live in your browser. Jeweller retail prices may differ; confirm the day's rate before buying.`}
      faqs={faqs}
      faqSource={`Sources: APGJSA sarafa bulletin of ${SARAPA_BAKED.dateLabel} for headline figures; gold-api.com XAG spot and ExchangeRate-API open endpoint for the labelled spot conversion. One tola = 11.6638 grams. Retail jewellery adds making charges over metal value.`}
    >
      <HubSection title="Silver rate in Pakistan: sarafa headline, live spot below">
        <div className="rounded-2xl border border-slate-300/40 bg-slate-300/10 px-5 py-4">
          <p className="text-lg font-semibold text-gray-100">
            APGJSA sarafa rate, {SARAPA_BAKED.dateLabel}: PKR {sarafaTola} per tola · PKR{' '}
            {sarafa10g} per 10 grams · about PKR {sarafaGram} per gram
          </p>
          <p className="mt-1 text-sm text-gray-300">
            Source: {SARAPA_BAKED.source}. This announced sarafa rate is the headline Pakistan
            rate on this page, updated when a new APGJSA bulletin is announced; the date above
            always shows which bulletin the figure comes from.
          </p>
          <p className="mt-2 text-sm text-gray-300">
            <strong className="text-gray-100">Second line, international spot converted:</strong>{' '}
            {perTola
              ? `PKR ${perTola} per tola · PKR ${perGram} per gram, from the world XAG spot at today's dollar rate, refreshed live in your browser in the table below.`
              : 'the live spot table below refreshes in your browser from the world XAG spot.'}{' '}
            The spot conversion usually sits below the sarafa rate. Do not read it as the rate a
            jeweller will quote; confirm the day&apos;s sarafa rate before buying.
          </p>
          <p className="mt-2 text-sm text-gray-300">
            Zakat nisab: {NISAB_SILVER_TOLA} tola of silver, worth PKR {nisabSilverValue} at
            this sarafa rate. The gold nisab is {NISAB_GOLD_TOLA} tola ({NISAB_GOLD_GRAMS}g).
          </p>
        </div>
        <p className="mt-5 text-sm font-semibold uppercase tracking-wide text-gray-400">
          Live international spot conversion (not the sarafa rate)
        </p>
        <div className="mt-2">
          <SilverLive initial={initial} />
        </div>
        <p className={`mt-4 ${prose}`}>
          The APGJSA sarafa rate is one national announced rate, so the silver price in Karachi,
          Lahore or Islamabad starts from the same figure before a jeweller adds making charges.
          Chandi ka rate is announced once a day from the world spot price and the rupee; the
          spot conversion above moves through the day and refreshes live in your browser as a
          reference line, not as a second Pakistan rate.
        </p>
      </HubSection>

      <HubSection title="Silver by weight: tola, gram and kilogram">
        <p className={prose}>
          Pakistan weighs silver in tola, and one tola is 11.6638 grams. That is why searches ask
          for silver per tola price in Pakistan, 10 tola silver price and 1 kg silver price side
          by side: they are the same rate at different weights, all listed in the spot table
          above. The {NISAB_SILVER_TOLA} tola row is the zakat nisab weight for silver, shown
          because many readers check the silver rate for zakat; at the sarafa headline rate
          that nisab is PKR {nisabSilverValue}. A silver biscuit or bar is priced by weight with a
          small dealer premium, while a silver ring, chain or bracelet adds making charges, so
          its shop price sits above the metal value.
        </p>
        <p className={`mt-3 ${prose}`}>
          Comparing metals? See the{' '}
          <Link href="/pakistan/gold-rate" className="text-cyan-300 underline">
            gold rate in Pakistan today
          </Link>{' '}
          for gold and silver prices side by side, or convert the dollar behind both rates on the{' '}
          <Link href="/pakistan/usd-to-pkr" className="text-cyan-300 underline">
            USD to PKR converter
          </Link>
          .
        </p>
      </HubSection>
    </HubShell>
  );
}
