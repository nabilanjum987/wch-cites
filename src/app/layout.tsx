import type { Metadata } from 'next'
import { Suspense } from 'react'
import './globals.css'
import Navbar from '@/components/shared/Navbar'
import Footer from '@/components/shared/Footer'
import TickerBarSlot from '@/components/shared/TickerBarSlot'
import GlobalAssistant from '@/components/shared/GlobalAssistant'
import { getMarketTickerItems } from '@/lib/tickers'

export const metadata: Metadata = {
  metadataBase: new URL('https://worldcityhub.com'),
  title: 'WorldCityHub - Every City, Live',
  description: 'Live weather, prayer times, gold rates for every city',
  verification: {
    // Code shown by Google in THIS property's Verify-ownership dialog
    // (2026-10-07). Note: it differs from the Cleared/CalcuFintor code —
    // Google issued a separate code for this property.
    google: '5pPSofE81SlcAaE1vQ_ZmI4-SL3__BMpzd0hQjkuPYE',
  },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Baked ticker snapshot (static conversion): real values in the
  // HTML for first paint/Google; TickerBarSlot refreshes live in the
  // browser after load. A failed build-time fetch bakes an empty bar
  // that the browser refresh fills — never a build failure.
  const bakedTickerItems = await getMarketTickerItems().catch(() => [])
  // P8 rework (billi FAIL fix) — this layout is deliberately STATIC:
  // no request-header read, no ticker fetch, not async. The ticker
  // fetch lives in TickerBarSlot, a Suspense-wrapped child below, so
  // the ticker does not opt the layout shell into request-time
  // rendering. (The slot still reads the page city from the proxy
  // header and falls back to Lahore for the homepage / non-city
  // pages.)
  return (
    <html lang='en' suppressHydrationWarning>
      <head>
        {/* Theme init (Polish Card 5): set data-theme from localStorage
            BEFORE first paint so there is no flash of the wrong theme.
            Default (no stored choice) is dark — the :root token set —
            and the server HTML carries no attribute. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('wch-theme');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t;}}catch(e){}`,
          }}
        />
      </head>
      <body>
        {/* Fixed top bar: ticker + navbar */}
        <div className="fixed top-0 left-0 right-0 z-50">
          <Suspense fallback={null}>
            <TickerBarSlot initialItems={bakedTickerItems} />
          </Suspense>
          <Navbar />
        </div>
        {/* Spacer: ticker ~28px + navbar 64px */}
        <div style={{ paddingTop: '92px' }}>
          {children}
          {/* Site footer on every page (20 Dec 2026 self-check: it
              previously existed only on the home page). */}
          <Footer />
        </div>
        {/* Globe mascot chatbot launcher on every page (20 Dec 2026:
            the only launcher, the round button is gone). */}
        <GlobalAssistant />
      </body>
    </html>
  )
}
