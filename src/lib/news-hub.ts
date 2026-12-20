// News hub categories + fetch, shared by the baked build render and
// the browser live refresh (static conversion, 20 Dec 2026). GNews
// uses the public key (NEXT_PUBLIC_GNEWS_KEY) when configured; with
// no key the hub shows its honest unavailable state.
import { fetchWorldNews, gnewsSearch, timeAgo, regionForCountry, type NewsArticle } from '@/lib/apis/news';

export const HUB_CATEGORIES = [
  { slug: 'world', label: 'World' },
  { slug: 'pakistan', label: 'Pakistan' },
  { slug: 'finance', label: 'Finance' },
  { slug: 'crypto', label: 'Crypto' },
  { slug: 'health', label: 'Health' },
  { slug: 'science', label: 'Discoveries & Science' },
  { slug: 'technology', label: 'Technology' },
  { slug: 'sports', label: 'Sports' },
] as const;

export type HubCategory = (typeof HUB_CATEGORIES)[number]['slug'];

export interface HubNewsItem {
  region: string;
  headline: string;
  source: string;
  time: string;
  url: string;
}

export async function fetchHubCategory(slug: HubCategory): Promise<NewsArticle[]> {
  switch (slug) {
    case 'world':
      return fetchWorldNews(24);
    case 'pakistan':
      return gnewsSearch('Pakistan', 'en', 10, 'all', 'PK');
    case 'finance':
      return gnewsSearch('stock market finance economy', 'en', 10, 'finance', '');
    case 'crypto':
      return gnewsSearch('bitcoin cryptocurrency', 'en', 10, 'finance', '');
    case 'health':
      return gnewsSearch('health medicine', 'en', 10, 'health', '');
    case 'science':
      return gnewsSearch('science discovery research', 'en', 10, 'tech', '');
    case 'technology':
      return gnewsSearch('technology', 'en', 10, 'tech', '');
    case 'sports':
      return gnewsSearch('sports', 'en', 10, 'sports', '');
  }
}

export function toHubItems(articles: NewsArticle[]): HubNewsItem[] {
  return articles.map((a) => ({
    region: regionForCountry(a.country || ''),
    headline: a.title,
    source: typeof a.source === 'string' ? a.source : a.source.name,
    time: timeAgo(a.publishedAt),
    url: a.url,
  }));
}
