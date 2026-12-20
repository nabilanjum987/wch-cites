import Link from 'next/link';
import { Globe } from 'lucide-react';

// Site footer (visual self-check fix, 20 Dec 2026): this is now the
// real footer rendered by the root layout on every page. It replaces
// the old unused footer whose links were dead '#' placeholders, and
// is based on the footer that previously lived inside the home
// page's AboutAndFooter (real routes only, theme tokens), plus a
// Pakistan Today column for the five Pakistan hub pages. Every href
// below is a route that exists today; do not add a link here before
// its page is live.
const footerLinks = {
  Explore: [
    { label: 'All Countries', href: '/countries' },
    { label: 'Compare Cities', href: '/compare' },
    { label: 'Horoscope', href: '/horoscope' },
    { label: 'News', href: '/news' },
  ],
  'Pakistan Today': [
    { label: 'Prayer Times in Pakistan', href: '/pakistan/prayer-times' },
    { label: 'Gold Rate in Pakistan', href: '/pakistan/gold-rate' },
    { label: 'Silver Rate in Pakistan', href: '/pakistan/silver-rate' },
    { label: 'USD to PKR Converter', href: '/pakistan/usd-to-pkr' },
    { label: 'Petrol Price in Pakistan', href: '/pakistan/petrol-price' },
  ],
  'Tools & Data': [
    { label: 'Gold & Rates', href: '/rates' },
    { label: 'My Location', href: '/my-location' },
    { label: 'Free Clock Widgets', href: '/clock-widgets' },
    { label: 'Improve WCH', href: '/improve' },
  ],
  'Top Cities': [
    { label: 'Lahore', href: '/pakistan/punjab/lahore' },
    { label: 'Karachi', href: '/pakistan/sindh/karachi' },
    { label: 'Islamabad', href: '/pakistan/islamabad-capital-territory/islamabad' },
  ],
  Company: [
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'Privacy', href: '/privacy' },
    { label: 'Data Sources', href: '/sources' },
  ],
};

export default function Footer() {
  return (
    // Extra bottom padding keeps the last footer row clear of the
    // fixed assistant launcher + mascot in the bottom-right corner.
    <footer className="border-t t-border-5 t-footer pt-12 pb-28 sm:pb-24 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 mb-10">
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="t-text font-semibold text-sm mb-4">{category}</h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="t-g500 t-hover-g300 text-sm transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t t-border-5">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-indigo-400" />
            <span className="t-text font-bold">WorldCityHub</span>
            <span className="t-g600 text-sm">Every City. Every Culture. Every Day.</span>
          </div>
          <p className="t-g600 text-sm">
            © {new Date().getFullYear()} WorldCityHub. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
