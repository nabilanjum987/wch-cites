'use client';

// News hub live layer (static conversion): baked headlines for every
// category arrive as props (Google + first paint), ?category= is read
// in the browser, and the active category refreshes live from GNews
// on load and every 15 minutes when the public key is configured.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import NewsClient from './NewsClient';
import {
  HUB_CATEGORIES,
  fetchHubCategory,
  toHubItems,
  type HubCategory,
  type HubNewsItem,
} from '@/lib/news-hub';

export default function NewsHubClient({
  baked,
}: {
  baked: Record<HubCategory, HubNewsItem[]>;
}) {
  const [active, setActive] = useState<HubCategory>('world');
  const [itemsByCategory, setItemsByCategory] = useState(baked);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('category');
    const found = HUB_CATEGORIES.find((c) => c.slug === q)?.slug;
    if (found) setActive(found);
  }, []);

  useEffect(() => {
    let live = true;
    const refresh = () => {
      fetchHubCategory(active)
        .then((articles) => {
          const fresh = toHubItems(articles);
          if (live && fresh.length > 0) {
            setItemsByCategory((prev) => ({ ...prev, [active]: fresh }));
          }
        })
        .catch(() => { /* keep baked headlines */ });
    };
    refresh();
    const id = setInterval(refresh, 15 * 60 * 1000);
    return () => {
      live = false;
      clearInterval(id);
    };
  }, [active]);

  return (
    <>
      <nav
        aria-label="News categories"
        className="mx-auto flex max-w-6xl flex-wrap gap-2 px-4 pt-6"
      >
        {HUB_CATEGORIES.map((c) => (
          <Link
            key={c.slug}
            href={c.slug === 'world' ? '/news' : `/news?category=${c.slug}`}
            aria-current={active === c.slug ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              setActive(c.slug);
              const url = c.slug === 'world' ? '/news' : `/news?category=${c.slug}`;
              window.history.replaceState(null, '', url);
            }}
            className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
              active === c.slug
                ? 'border-cyan-400/60 bg-cyan-400/15 font-semibold text-cyan-200'
                : 'border-white/15 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
            }`}
          >
            {c.label}
          </Link>
        ))}
      </nav>
      <NewsClient items={itemsByCategory[active] ?? []} />
    </>
  );
}
