import type { Metadata } from 'next';
import HubShell, { HubSection, prose } from '@/components/research/HubShell';
import { UsdConverter } from '@/components/research/LiveHubs';
import { getUsdPkrRate } from '@/lib/gold';
import { fmtPkr } from '@/lib/data/pakistan-hubs';
import type { AeoFaq } from '@/components/aeo/AnswerLayer';
import Link from 'next/link';

// USD to PKR converter (research-add, 20 Dec 2026). 77 WIN keywords
// from the 30 Nov 2026 sheet, an amount-based family (1000 usd to
// pkr, 25 dollars in pakistani rupees, and so on). Baked rate at
// build, refreshed live in the browser from the same open endpoint.

const PATH = '/pakistan/usd-to-pkr';
const TITLE = 'USD to PKR Converter Today | WorldCityHub';
const DESCRIPTION =
  'USD to PKR converter with today\u2019s dollar rate in Pakistan: convert 1, 10, 100, 1000 dollars and more to Pakistani rupees, live.';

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
  const conv = (usd: number) => (fx ? fmtPkr(usd * fx) : null);

  const faqs: AeoFaq[] = [
    {
      q: 'What is 1 USD to PKR today?',
      a: fx
        ? `1 USD to PKR today is PKR ${fmtPkr(fx, 2)} at the ExchangeRate-API open reference rate used on this page. That is the daily reference rate; banks and open-market exchange bureaus in Pakistan quote their own buying and selling rates around it, so the rupees you receive for a dollar can differ slightly by where you exchange.`
        : '1 USD to PKR is shown at the top of this page from the ExchangeRate-API open reference rate. The feed could not be read at the last update, so no figure is shown in its place; please refresh shortly.',
    },
    {
      q: 'How much is 100 dollars in Pakistani rupees?',
      a: fx
        ? `100 dollars in Pakistani rupees is PKR ${conv(100)} today, at PKR ${fmtPkr(fx, 2)} per dollar. The conversion table above lists the amounts people search most, from 5 usd to pkr and 10 dollar to pkr up to 50,000 dollars in Pakistani rupees, all at the same live rate, and the converter handles any other amount.`
        : '100 dollars in Pakistani rupees is 100 multiplied by today\u2019s dollar rate, shown at the top of this page. The feed could not be read at the last update; please refresh shortly.',
    },
    {
      q: 'How much is 1000 USD to PKR?',
      a: fx
        ? `1000 USD to PKR is PKR ${conv(1000)} today. The same rate gives 500 dollars as PKR ${conv(500)} and 10,000 dollars as PKR ${conv(10000)}. Remittances sent to Pakistan are converted by the receiving bank or exchange company at its own rate, so the amount credited can differ a little from this reference conversion.`
        : '1000 USD to PKR is 1,000 multiplied by today\u2019s dollar rate, shown at the top of this page. The feed could not be read at the last update; please refresh shortly.',
    },
    {
      q: 'How much is 1 million dollars in Pakistani rupees?',
      a: fx
        ? `1 million dollars in Pakistani rupees is PKR ${conv(1000000)} today, and 1 billion dollars is PKR ${conv(1000000000)} at the same rate of PKR ${fmtPkr(fx, 2)} per dollar. Large conversions in practice go through banks, which apply their own rate and documentation requirements, so treat these as reference figures.`
        : '1 million dollars in Pakistani rupees is one million multiplied by today\u2019s dollar rate, shown at the top of this page. The feed could not be read at the last update; please refresh shortly.',
    },
    {
      q: 'Why is the open market dollar rate different?',
      a: 'The open market dollar rate in Pakistan can differ from the reference rate because exchange bureaus price cash dollars on local supply and demand, and banks price transfers separately. The rate on this page is the ExchangeRate-API open daily reference, refreshed live, which is the right figure for comparing and converting, while the rate you transact at is the one your bank or bureau quotes.',
    },
    {
      q: 'How do I convert PKR to USD?',
      a: fx
        ? `To convert Pakistani rupees to US dollars, divide by today's rate: PKR ${fmtPkr(fx, 2)} buys one dollar, so 100,000 rupees is about $ ${fmtPkr(100000 / fx, 2)}. Use the switch button on the converter above to flip direction; it applies the same live rate both ways, before any bank or bureau margin.`
        : 'To convert Pakistani rupees to US dollars, divide by today\u2019s dollar rate shown at the top of this page, or use the switch button on the converter above. The feed could not be read at the last update; please refresh shortly.',
    },
  ];

  return (
    <HubShell
      name="USD to PKR Converter"
      path={PATH}
      description={DESCRIPTION}
      eyebrow="Pakistan · Dollar rate"
      h1="USD to PKR Converter"
      directAnswer={
        fx
          ? `One US dollar equals PKR ${fmtPkr(fx, 2)} today at the open reference rate, so 100 dollars is PKR ${conv(100)} and 1,000 dollars is PKR ${conv(1000)}. Use the converter below for any amount, or read the table for the amounts searched most. The rate refreshes live in your browser.`
          : 'This converter turns US dollars into Pakistani rupees at today\u2019s open reference rate, refreshed live in your browser, with a table for the amounts searched most. The rate feed could not be read at the last update, so no figure is shown in its place. Please refresh shortly for the live dollar rate.'
      }
      directSource="Source: ExchangeRate-API open endpoint, daily USD/PKR reference rate, refreshed live in your browser. Bank and open-market rates may differ slightly."
      faqs={faqs}
      faqSource="Source: ExchangeRate-API open endpoint. Reference conversion only; banks and exchange bureaus apply their own buying and selling rates."
    >
      <HubSection title="Dollar rate in Pakistan today and converter">
        <UsdConverter initialFx={fx} />
        <p className={`mt-4 ${prose}`}>
          Most dollar searches in Pakistan are amounts, not the rate itself: 25 usd to pkr, 3000
          dollars in Pakistani rupees, 50 dollar to pkr. The table answers those amounts at
          today&apos;s rate, and the converter takes anything else, in both directions. The dollar
          rate also sits behind the{' '}
          <Link href="/pakistan/gold-rate" className="text-cyan-300 underline">
            gold rate in Pakistan
          </Link>{' '}
          and the{' '}
          <Link href="/pakistan/silver-rate" className="text-cyan-300 underline">
            silver rate in Pakistan
          </Link>
          , because both metals are priced in dollars worldwide and converted into rupees here.
        </p>
      </HubSection>

      <HubSection title="Reference rate, bank rate and open market rate">
        <p className={prose}>
          Three dollar rates circulate in Pakistan. The reference rate, like the one on this page,
          is the daily benchmark used for conversion and comparison. Banks apply their own rate to
          transfers, remittances and card payments. Exchange bureaus quote cash buying and selling
          rates in the open market, which move with local demand for physical dollars. For
          planning and comparing, the reference conversion is the honest figure; for transacting,
          the quote from your bank or bureau is the one that counts, and the gap between them is
          their margin.
        </p>
      </HubSection>
    </HubShell>
  );
}
