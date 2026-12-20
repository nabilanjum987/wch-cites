// Server shell for the Pakistan research hubs (20 Dec 2026).
// Same visual language as the rest of the site: dark navy ground,
// amber eyebrow, white/5 cards, cyan links. One H1, breadcrumb,
// direct answer under the heading, visible FAQ block whose array
// also feeds the FAQPage schema, related-hub links, source line.

import type { ReactNode } from 'react';
import Link from 'next/link';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbJsonLd } from '@/lib/seo/breadcrumbs';
import { DirectAnswer, FaqBlock, faqPageSchema, type AeoFaq } from '@/components/aeo/AnswerLayer';
import { HUB_LINKS } from '@/lib/data/pakistan-hubs';

export interface HubShellProps {
  /** Breadcrumb leaf + WebPage name. */
  name: string;
  path: string;
  description: string;
  eyebrow: string;
  h1: string;
  /** 50 to 70 word direct answer. */
  directAnswer: string;
  directSource: string;
  faqs: AeoFaq[];
  faqSource: string;
  children: ReactNode;
}

export default function HubShell({
  name,
  path,
  description,
  eyebrow,
  h1,
  directAnswer,
  directSource,
  faqs,
  faqSource,
  children,
}: HubShellProps) {
  const webPage = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name,
    url: `https://worldcityhub.com${path}`,
    description,
    isPartOf: { '@type': 'WebSite', name: 'WorldCityHub', url: 'https://worldcityhub.com' },
    about: { '@type': 'Country', name: 'Pakistan' },
  };
  const crumbs = breadcrumbJsonLd([
    { name: 'WorldCityHub', path: '/' },
    { name: 'Pakistan', path: '/pakistan' },
    { name, path },
  ]);
  return (
    <main className="min-h-screen bg-[#0a0e1a] text-white">
      <JsonLd data={webPage} />
      <JsonLd data={crumbs} />
      {faqs.length > 0 && <JsonLd data={faqPageSchema(faqs)} />}
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-400">
          <Link href="/" className="hover:text-white">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/pakistan" className="hover:text-white">Pakistan</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-200">{name}</span>
        </nav>
        <p className="mt-6 text-[11px] font-bold uppercase tracking-widest text-amber-400">
          {eyebrow}
        </p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">{h1}</h1>
        <div className="mt-6">
          <DirectAnswer answer={directAnswer} source={directSource} />
        </div>
        <div className="mt-10 space-y-12">{children}</div>
        <div className="mt-12">
          <FaqBlock faqs={faqs} source={faqSource} title="Questions and answers" />
        </div>
        <section aria-label="Pakistan today" className="mt-12">
          <h2 className="text-2xl font-bold text-white">Pakistan today on WorldCityHub</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {HUB_LINKS.filter((l) => l.href !== path).map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="block rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-cyan-300 hover:border-amber-400"
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/pakistan"
                className="block rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-cyan-300 hover:border-amber-400"
              >
                Pakistan city guide
              </Link>
            </li>
            <li>
              <Link
                href="/rates"
                className="block rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-cyan-300 hover:border-amber-400"
              >
                World rates: gold, silver and currencies
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}

export function HubSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="text-2xl font-bold text-white">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

// Wider measure (20 Dec visual check: max-w-3xl left the right side
// of the max-w-6xl container empty on the new hub pages).
export const prose = 'max-w-4xl leading-relaxed text-gray-300';
