import type { Metadata } from 'next';
import HubShell, { HubSection, prose } from '@/components/research/HubShell';
import { PetrolCalculator, ScrollHint } from '@/components/research/LiveHubs';
import { PETROL_BAKED, fmtPkr } from '@/lib/data/pakistan-hubs';
import type { AeoFaq } from '@/components/aeo/AnswerLayer';
import Link from 'next/link';

// Petrol price in Pakistan (research-add, 20 Dec 2026). 35 WIN
// keywords from the 30 Nov 2026 sheet, headed by petrol price in
// pakistan (104K). No live OGRA API exists, so the notified prices
// are baked with explicit source + effective date (verified 20 Dec
// 2026) and refreshed by rebuild after each notification. No price
// on this page is estimated.

const PATH = '/pakistan/petrol-price';
const TITLE = 'Petrol Price in Pakistan Today | WorldCityHub';
const DESCRIPTION =
  'Petrol price in Pakistan today per litre, OGRA notified: petrol, diesel, kerosene and light diesel prices with recent price history.';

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

const petrol = PETROL_BAKED.prices[0];
const diesel = PETROL_BAKED.prices[1];

const faqs: AeoFaq[] = [
  {
    q: 'What is the petrol price in Pakistan today?',
    a: `The petrol price in Pakistan today is Rs ${petrol.perLitre} per litre, the OGRA-notified ex-depot price effective ${PETROL_BAKED.effectiveFrom} and held unchanged through ${PETROL_BAKED.heldThrough}. Pakistan petrol price is one notified national figure, so the same rate applies in Lahore, Karachi, Islamabad and every other city, with small pump differences for freight and rounding.`,
  },
  {
    q: 'What is the diesel price in Pakistan today?',
    a: `High-speed diesel in Pakistan today is Rs ${diesel.perLitre} per litre, notified by OGRA alongside petrol and effective ${PETROL_BAKED.effectiveFrom}. Diesel and petrol prices in Pakistan today moved together in the latest revision: petrol was cut by Rs 5 and diesel by Re 1, then both were held unchanged through ${PETROL_BAKED.heldThrough}. Kerosene and light diesel oil are listed in the table above.`,
  },
  {
    q: 'Who sets the petrol price in Pakistan?',
    a: 'Petrol prices in Pakistan are notified by the Oil and Gas Regulatory Authority, OGRA, under the federal government\u2019s pricing mechanism. The notified price is built from international oil prices, the rupee-dollar rate, import costs, duties, levies and margins. Revisions are announced in OGRA notifications, which is the source this page follows; there is no live price feed to stream.',
  },
  {
    q: 'Why does the petrol price in Pakistan increase or decrease?',
    a: 'The petrol price in Pakistan increases or decreases mainly with two things: the world price of oil and the value of the rupee against the dollar, because fuel is imported in dollars. When either rises, the notified price tends to rise; when they fall, OGRA can cut it, as in the Rs 5 reduction effective 18 December 2026 shown in the history table.',
  },
  {
    q: 'Is the petrol price the same in Lahore and Karachi?',
    a: `The notified petrol price is national, Rs ${petrol.perLitre} per litre, so petrol price in Pakistan today in Lahore starts from the same figure as Karachi, Islamabad, Peshawar and Multan. The price at a specific pump can differ slightly because of the cost of carrying fuel to that station and rounding, so the pump display is the final figure.`,
  },
  {
    q: 'What was the highest petrol price in Pakistan?',
    a: 'In the recent history on this page, petrol stood at Rs 325 per litre in mid-November 2026 before December\u2019s cuts brought it to Rs 301. Longer records span many pricing regimes, from the years when prices were revised monthly to the current frequent revisions, so a single all-time figure needs the full OGRA archive; this page lists the verified recent history instead of guessing.',
  },
];

export default function Page() {
  return (
    <HubShell
      name="Petrol Price in Pakistan"
      path={PATH}
      description={DESCRIPTION}
      eyebrow="Pakistan · Petrol price"
      h1="Petrol Price in Pakistan Today"
      directAnswer={`The petrol price in Pakistan today is Rs ${petrol.perLitre} per litre, and high-speed diesel is Rs ${diesel.perLitre} per litre. These are the OGRA-notified ex-depot prices effective ${PETROL_BAKED.effectiveFrom}, held unchanged through ${PETROL_BAKED.heldThrough}. The table below lists petrol, diesel, kerosene and light diesel oil, with the recent price history.`}
      directSource={`Source: ${PETROL_BAKED.source}. Effective ${PETROL_BAKED.effectiveFrom}, held through ${PETROL_BAKED.heldThrough}, checked ${PETROL_BAKED.checkedOn}.`}
      faqs={faqs}
      faqSource={`Source: ${PETROL_BAKED.source}. Prices are OGRA-notified ex-depot rates; pump prices can differ slightly with freight and rounding.`}
    >
      <HubSection title="Today's petrol and diesel prices in Pakistan">
        <ScrollHint />
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[460px] text-left text-sm">
            <thead className="bg-white/5 text-gray-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Fuel</th>
                <th className="px-4 py-3 font-semibold">Price today (Rs per litre)</th>
                <th className="px-4 py-3 font-semibold">Previous price</th>
                <th className="px-4 py-3 font-semibold">Change</th>
              </tr>
            </thead>
            <tbody>
              {PETROL_BAKED.prices.map((p) => (
                <tr key={p.fuel} className="border-t border-white/5 text-gray-200">
                  <td className="px-4 py-3 font-semibold text-white">{p.fuel}</td>
                  <td className="px-4 py-3 font-semibold text-white">Rs {fmtPkr(p.perLitre, 2)}</td>
                  <td className="px-4 py-3">Rs {fmtPkr(p.previous, 2)}</td>
                  <td className="px-4 py-3">
                    {p.perLitre === p.previous
                      ? 'Unchanged'
                      : `Down Rs ${fmtPkr(p.previous - p.perLitre, 2)}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-gray-400">
          Source: {PETROL_BAKED.source}. Effective {PETROL_BAKED.effectiveFrom}, held unchanged
          through {PETROL_BAKED.heldThrough}. Checked {PETROL_BAKED.checkedOn}. OGRA revises
          prices by notification, so this page is updated after each notification; the official
          notifications are at{' '}
          <a
            href="https://www.ogra.org.pk"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-300 underline"
          >
            ogra.org.pk
          </a>
          .
        </p>
        <div className="mt-6">
          <PetrolCalculator perLitre={petrol.perLitre} />
        </div>
      </HubSection>

      <HubSection title="Petrol price history in Pakistan, December 2026">
        <p className={prose}>
          December 2026 brought a run of cuts. Petrol price in Pakistan fell from Rs 315 per litre
          on 8 December to Rs {petrol.perLitre} on 18 December, and diesel from Rs 341 to Rs{' '}
          {diesel.perLitre} over the same days, before the weekend hold through{' '}
          {PETROL_BAKED.heldThrough}. The old petrol price in Pakistan for each revision is listed
          below, from the same OGRA notifications.
        </p>
        <div className="mt-4">
          <ScrollHint />
          <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[460px] text-left text-sm">
            <thead className="bg-white/5 text-gray-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Effective from</th>
                <th className="px-4 py-3 font-semibold">Petrol (Rs per litre)</th>
                <th className="px-4 py-3 font-semibold">Diesel (Rs per litre)</th>
              </tr>
            </thead>
            <tbody>
              {PETROL_BAKED.history.map((h) => (
                <tr key={h.from} className="border-t border-white/5 text-gray-200">
                  <td className="px-4 py-3">{h.from}</td>
                  <td className="px-4 py-3 font-semibold text-white">Rs {h.petrol}</td>
                  <td className="px-4 py-3 font-semibold text-white">Rs {h.diesel}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      </HubSection>

      <HubSection title="How the petrol price in Pakistan is set">
        <p className={prose}>
          Current petrol price in Pakistan is not set by petrol pumps. OGRA works out the notified
          ex-depot price from international benchmark prices, the rupee-dollar exchange rate,
          import and freight costs, duties, the petroleum levy and dealer and company margins, and
          the federal government announces the revision. That is why the{' '}
          <Link href="/pakistan/usd-to-pkr" className="text-cyan-300 underline">
            dollar rate in Pakistan
          </Link>{' '}
          matters to every fuel revision: a weaker rupee makes imported fuel dearer even when
          world oil is flat. Petrol per litre price in Pakistan is national, so Lahore, Karachi,
          Islamabad, Peshawar and Multan all start from the same notified figure, and the pump
          display, with small freight and rounding differences, is what you finally pay.
        </p>
      </HubSection>
    </HubShell>
  );
}
