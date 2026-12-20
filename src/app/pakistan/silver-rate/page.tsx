import type { Metadata } from 'next';
import HubShell, { HubSection, prose } from '@/components/research/HubShell';
import { SilverLive, type MetalInitial } from '@/components/research/LiveHubs';
import { fetchSilverRates } from '@/lib/apis/rates';
import { getUsdPkrRate } from '@/lib/gold';
import { fmtPkr } from '@/lib/data/pakistan-hubs';
import type { AeoFaq } from '@/components/aeo/AnswerLayer';
import Link from 'next/link';

// Silver rate in Pakistan (research-add, 20 Dec 2026). 40 WIN
// keywords from the 30 Nov 2026 sheet, headed by silver rate in
// pakistan (165K). Baked snapshot from the gold-api XAG spot at
// build, refreshed live in the browser from the same feed.

const PATH = '/pakistan/silver-rate';
const TITLE = 'Silver Rate in Pakistan Today | WorldCityHub';
const DESCRIPTION =
  'Silver rate in Pakistan today per tola and per gram in PKR, live from the XAG spot: 1 tola, 10 tola, 1 kg and 925 silver prices.';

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
  const perKg = silver ? fmtPkr(silver.per_kg) : null;

  const faqs: AeoFaq[] = [
    {
      q: 'What is the silver rate in Pakistan today?',
      a: perTola
        ? `The silver rate in Pakistan today is PKR ${perTola} per tola, or PKR ${perGram} per gram, converted from the gold-api XAG silver spot at the day's dollar rate. Silver price in Pakistan moves with the world spot price and the rupee, so the figure on this page refreshes live in your browser and shows its source and time.`
        : 'The silver rate in Pakistan today is converted from the gold-api XAG silver spot at the day\u2019s dollar rate, per tola and per gram. The live figure is unavailable at this moment because the feed could not be read; this page shows no estimate in its place, so please refresh shortly.',
    },
    {
      q: 'What is 1 tola silver price in Pakistan today?',
      a: perTola
        ? `1 tola silver price in Pakistan today is PKR ${perTola}. One tola is 11.6638 grams, the traditional weight for precious metal in Pakistan, so the per tola price is the per gram rate of PKR ${perGram} multiplied by 11.6638. Jewellers add making charges on finished pieces, so a silver ring or chain costs more than its metal weight alone.`
        : '1 tola silver price in Pakistan is the per gram rate multiplied by 11.6638, the grams in one tola. The live figure is unavailable at this moment; please refresh shortly.',
    },
    {
      q: 'What is 1 kg silver price in Pakistan?',
      a: perKg
        ? `1 kg silver price in Pakistan today is PKR ${perKg}, at PKR ${perGram} per gram from the live XAG spot. A 1 kilo silver bar or biscuit is priced by weight like this, though dealers may add a small premium over spot for bars and coins. The weight table above also lists 10 tola and 52.5 tola, the zakat nisab weight for silver.`
        : '1 kg silver price in Pakistan is the per gram rate multiplied by 1,000. The live figure is unavailable at this moment; please refresh shortly.',
    },
    {
      q: 'What is 925 silver price in Pakistan?',
      a: silver
        ? `925 silver, or sterling silver, is 92.5 percent pure, so its metal value per gram in Pakistan today is about PKR ${fmtPkr(silver.sterling_per_gram, 2)}, derived from the pure silver rate of PKR ${perGram} per gram. Italian silver and finished jewellery are usually 925, and the retail price adds design and making charges over this metal value.`
        : '925 silver is 92.5 percent pure, so its metal value is 92.5 percent of the pure silver per gram rate. The live figure is unavailable at this moment; please refresh shortly.',
    },
    {
      q: 'Why does the silver rate in Pakistan change every day?',
      a: 'The silver rate in Pakistan changes because two prices move at once: the world silver spot price in dollars, and the rupee against the dollar. When either rises, silver in rupees rises. Local demand, import costs and jeweller margins then shape the retail price you are quoted in the bazaar, which can differ from the spot-derived rate shown here.',
    },
    {
      q: 'Is silver a good investment in Pakistan?',
      a: 'Silver is bought in Pakistan both as jewellery and as bars and coins for saving, and its price per tola is far lower than gold, which makes small purchases easier. It is also more volatile than gold, and retail spreads on jewellery can be wide. This page shows the live rate and weights so you can compare quotes; it does not give investment advice.',
    },
  ];

  return (
    <HubShell
      name="Silver Rate in Pakistan"
      path={PATH}
      description={DESCRIPTION}
      eyebrow="Pakistan · Silver rate"
      h1="Silver Rate in Pakistan Today"
      directAnswer={
        perTola
          ? `The silver rate in Pakistan today is PKR ${perTola} per tola and PKR ${perGram} per gram, converted live from the world XAG silver spot at today's dollar rate. One kilogram of silver costs PKR ${perKg}. The table below lists 1 tola, 10 tola, 52.5 tola and 925 sterling prices, refreshed in your browser.`
          : 'The silver rate in Pakistan today is converted live from the world XAG silver spot at today\u2019s dollar rate, shown per tola, per gram and per kilogram in the table below. The feed could not be read at the last update, so no figure is shown in its place. Please refresh shortly for the live rate.'
      }
      directSource="Source: gold-api.com XAG silver spot, converted at the ExchangeRate-API open USD/PKR rate. Refreshed live in your browser; jeweller retail prices may differ."
      faqs={faqs}
      faqSource="Sources: gold-api.com XAG spot; ExchangeRate-API open endpoint for USD/PKR. One tola = 11.6638 grams. Retail jewellery adds making charges over metal value."
    >
      <HubSection title="Silver price in Pakistan today, live">
        <SilverLive initial={initial} />
        <p className={`mt-4 ${prose}`}>
          Silver rate today in Pakistan is one national spot-derived figure: the world silver
          price, converted into rupees. There is no separate city quote, so the silver price in
          Karachi, Lahore or Islamabad starts from this same rate before a jeweller adds making
          charges. Chandi ka rate moves through the day with the spot market, which is why this
          page refreshes the figure live in your browser instead of printing a fixed number.
        </p>
      </HubSection>

      <HubSection title="Silver by weight: tola, gram and kilogram">
        <p className={prose}>
          Pakistan weighs silver in tola, and one tola is 11.6638 grams. That is why searches ask
          for silver per tola price in Pakistan, 10 tola silver price and 1 kg silver price side
          by side: they are the same rate at different weights, all listed in the table above.
          The 52.5 tola row is the zakat nisab weight for silver, shown because many readers
          check the silver rate for zakat. A silver biscuit or bar is priced by weight with a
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
