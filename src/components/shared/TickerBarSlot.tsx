'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import TickerBar from '@/components/shared/TickerBar'
import { getMarketTickerItems, PUBLISHED_CITIES, type MarketItem } from '@/lib/tickers'

// Static conversion (20 Dec 2026): the ticker's live layer must not
// die with static hosting. The layout bakes a snapshot at build time
// (initialItems, so first paint + Google see real values), then this
// slot refreshes every item in the visitor's browser on load and
// every 5 minutes — gold, silver, FX, BTC, Brent, Fear & Greed,
// population tick and next prayer (local solar formula). All sources
// are keyless public endpoints; a failed refresh keeps the last good
// values instead of blanking the bar.
export default function TickerBarSlot({ initialItems = [] }: { initialItems?: MarketItem[] }) {
  const pathname = usePathname() ?? ''
  const segs = pathname.split('/').filter(Boolean)
  const pageCity = segs.length >= 3 ? segs[2] : undefined
  const gatePrayer = !PUBLISHED_CITIES.some((c) => c.slug === pageCity)
  const [items, setItems] = useState<MarketItem[]>(initialItems)

  useEffect(() => {
    let live = true
    const refresh = () => {
      getMarketTickerItems(pageCity)
        .then((fresh) => {
          if (live && fresh.length > 0) setItems(fresh)
        })
        .catch(() => { /* keep last good values */ })
    }
    refresh()
    const id = setInterval(refresh, 5 * 60 * 1000)
    return () => {
      live = false
      clearInterval(id)
    }
  }, [pageCity])

  if (items.length === 0) return null
  return <TickerBar items={items} gatePrayer={gatePrayer} />
}
