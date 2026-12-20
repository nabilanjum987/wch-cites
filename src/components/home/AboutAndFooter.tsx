import { Globe } from 'lucide-react';

// Home About section only (visual self-check fix, 20 Dec 2026): the
// site footer that used to be rendered here now lives in
// src/components/shared/Footer.tsx and is rendered by the root
// layout on every page, so the home page must not render a second
// one. The file/export name is kept to avoid import churn.

export default function AboutAndFooter() {
  return (
    <section className="py-16 px-4 border-t t-border-5">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Globe className="w-8 h-8 text-indigo-400" />
              <h2 className="text-2xl font-bold t-text">About WorldCityHub</h2>
            </div>
            <p className="t-g400 text-base leading-relaxed mb-4">
              WorldCityHub was built on one simple idea: every city on earth deserves its own
              page with real, useful, daily-updated information. Each page carries live weather,
              prayer and faith times, gold rates, local news, heritage products, famous people,
              and cultural events, all in one place.
            </p>
            <p className="t-g400 text-base leading-relaxed">
              We are building live city pages across 195 countries, with data updated throughout the day.
              Whether you are a traveller, a member of a diaspora community, a student, or
              just someone curious about the world, WorldCityHub is built for you.
            </p>
            <p className="t-g400 text-base leading-relaxed mt-4">
              Behind every page is a person who checks it by hand, because a city is someone's
              home, not just a pin on a map. We would rather show less and have it right than
              show more and have it wrong.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { value: '20', label: 'Page Templates' },
              { value: '195', label: 'Countries' },
              { value: '20+', label: 'Data Points Per City' },
              { value: '24/7', label: 'Live Updates' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl t-card border t-border p-5 text-center"
              >
                <div className="text-indigo-400 text-3xl font-bold mb-1">{stat.value}</div>
                <div className="t-g500 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
