import type { Metadata } from 'next';
import HubShell, { HubSection, prose } from '@/components/research/HubShell';
import { GoldLive, type MetalInitial } from '@/components/research/LiveHubs';
import { getGoldPkr, getUsdPkrRate } from '@/lib/gold';
import { HUB_CITIES, fmtPkr } from '@/lib/data/pakistan-hubs';
import type { AeoFaq } from '@/components/aeo/AnswerLayer';
import Link from 'next/link';

// Gold rate in Pakistan hub (research-add, 20 Dec 2026). 96 WIN
// keywords from the 30 Nov 2026 sheet plus the city gold clusters.
// Baked snapshot from the gold-api XAU spot at build, refreshed live
// in the browser. One national spot-derived rate; city pages carry
// the same figure and say so.

const PATH = '/pakistan/gold-rate';
const TITLE = 'Gold Rate in Pakistan Today | WorldCityHub';
const DESCRIPTION =
  'Gold rate in Pakistan today per tola and per gram in PKR: 24K, 22K, 21K and 18K prices, city gold rates and jewellery weight prices, live.';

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
  const k22Tola = gold ? fmtPkr(gold.perTola * (22 / 24)) : null;
  const k18Gram = gold ? fmtPkr(gold.perGram * (18 / 24)) : null;

  const faqs: AeoFaq[] = [
    {
      q: 'What is the gold rate in Pakistan today?',
      a: perTola
        ? `The gold rate in Pakistan today is PKR ${perTola} per tola for 24 karat gold, or PKR ${perGram} per gram, converted live from the gold-api XAU spot at the day's dollar rate. Today's gold rate is one national spot-derived figure, so it is the same starting point in Lahore, Karachi, Islamabad and every other city before jeweller margins.`
        : 'The gold rate in Pakistan today is converted live from the gold-api XAU spot at the day\u2019s dollar rate, per tola and per gram. The feed could not be read at the last update, so no figure is shown in its place; please refresh shortly.',
    },
    {
      q: 'What is 22 carat gold price in Pakistan today per tola?',
      a: k22Tola
        ? `22 carat gold price in Pakistan today is PKR ${k22Tola} per tola, which is 22/24 of the 24 karat rate of PKR ${perTola} per tola. Most jewellery in Pakistan is 22K or 21K, so the karat table above lists 24, 22, 21, 20 and 18 karat per gram and per tola, all from the same live spot figure.`
        : '22 carat gold is 22/24 of the 24 karat rate, per gram and per tola, as listed in the karat table above. The live figure is unavailable at this moment; please refresh shortly.',
    },
    {
      q: 'What is 18 carat gold price in Pakistan?',
      a: k18Gram
        ? `18 carat gold price in Pakistan today is PKR ${k18Gram} per gram, which is 18/24 of the 24 karat rate. 18K gold is common in lighter and white gold jewellery because the alloy is harder. White gold price in Pakistan follows the same 18K metal value, with the retail price set by design and making charges.`
        : '18 carat gold is 18/24 of the 24 karat rate per gram, as listed in the karat table above. The live figure is unavailable at this moment; please refresh shortly.',
    },
    {
      q: 'How much is a gold ring, chain or earrings in Pakistan?',
      a: perGram
        ? `A gold ring, chain, bracelet, earrings, tops or nose pin in Pakistan is priced by its weight and karat, plus making charges. At today's 24K rate of PKR ${perGram} per gram, a 2 gram gold ring carries about PKR ${fmtPkr((gold?.perGram ?? 0) * 2)} of metal value before making charges, and a 1 gram gold nose ring about PKR ${perGram}. The weight table above covers 1 gram to 10 tola.`
        : 'Gold jewellery in Pakistan is priced by weight and karat plus making charges, using the per gram rate in the tables above. The live figure is unavailable at this moment; please refresh shortly.',
    },
    {
      q: 'Is the gold rate different in Lahore, Karachi and other cities?',
      a: 'The gold rate on this page is the national spot-derived figure, so the starting rate is the same in Lahore, Karachi, Islamabad, Peshawar, Multan and Faisalabad. Each city page linked below carries that city\u2019s figure from the same feed. Jewellers\u2019 retail prices for finished pieces can still differ from shop to shop and city to city.',
    },
    {
      q: 'Is there a Pakistan gold rate app?',
      a: 'WorldCityHub does not publish a gold rate app. This page does the same job in the browser: the gold rate in Pakistan today per tola and per gram, by karat and by weight, refreshed live from the XAU spot with its source and time shown. Bookmark it for the daily rate, and use the city pages for your own city\u2019s figure.',
    },
  ];

  return (
    <HubShell
      name="Gold Rate in Pakistan"
      path={PATH}
      description={DESCRIPTION}
      eyebrow="Pakistan · Gold rate"
      h1="Gold Rate in Pakistan Today"
      directAnswer={
        perTola
          ? `The gold rate in Pakistan today is PKR ${perTola} per tola for 24 karat gold and PKR ${perGram} per gram, converted live from the world XAU spot at today's dollar rate. The tables below list 22K, 21K, 20K and 18K prices and weights from 1 gram to 10 tola, refreshed in your browser.`
          : 'The gold rate in Pakistan today is converted live from the world XAU spot at today\u2019s dollar rate, shown per tola and per gram for 24K, 22K, 21K, 20K and 18K in the tables below. The feed could not be read at the last update, so no figure is shown in its place. Please refresh shortly.'
      }
      directSource="Source: gold-api.com XAU spot, converted at the ExchangeRate-API open USD/PKR rate. Refreshed live in your browser; jeweller retail prices may differ."
      faqs={faqs}
      faqSource="Sources: gold-api.com XAU spot; ExchangeRate-API open endpoint for USD/PKR. One tola = 11.6638 grams, one masha = 0.972 gram. Jewellery adds making charges over metal value."
    >
      <HubSection title="Today's gold rate in Pakistan, live">
        <GoldLive initial={initial} />
        <p className={`mt-4 ${prose}`}>
          پاکستان میں آج سونے کی قیمت: aaj ka sone ka rate, today&apos;s gold price in Pakistan,
          starts from one national figure: the
          world gold spot in dollars, converted at the day&apos;s dollar rate. Gold ki price moves
          through the day with both, which is why this page refreshes live in your browser and
          shows its source and time instead of printing a fixed morning number. For the metal
          beside it, chandi ka rate, see the{' '}
          <Link href="/pakistan/silver-rate" className="text-cyan-300 underline">
            silver rate in Pakistan today
          </Link>
          .
        </p>
      </HubSection>

      <HubSection title="Gold rate in Pakistan by city">
        <p className={prose}>
          Gold rate today in Lahore, Karachi, Islamabad, Peshawar, Multan, Faisalabad and
          Rawalpindi all start from the same national spot-derived rate above; each city page
          carries its own figure, karat table and 30-day price history from the same feed.
          Gujranwala, Sialkot and Sargodha gold rates follow the same national figure on this
          page until their city pages are published.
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
          are weight times karat rate, plus making charges. The weight table above gives the
          metal value for 1 gram, 2 gram, 2.5 gram, 3 gram and 5 gram pieces, 1 masha, and 1, 5
          and 10 tola, so you can check a quote before the making charges are added. A gold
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
