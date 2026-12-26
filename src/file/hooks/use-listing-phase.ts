import { useEffect, useState } from 'react'

export type ListingPhase = 'placeholder' | 'settling' | 'ready'
const SETTLE_MS = 250
export function useListingPhase(
  pending: boolean,
  listing: string,
): ListingPhase {
  const [landed, setLanded] = useState(0)
  const [settled, setSettled] = useState(0)
  const [seen, setSeen] = useState({ pending, listing })

  if (seen.pending !== pending || seen.listing !== listing) {
    setSeen({ pending, listing })
    if (!pending) setLanded((count) => count + 1)
  }

  useEffect(() => {
    if (landed === settled) return
    const timer = window.setTimeout(() => setSettled(landed), SETTLE_MS)
    return () => window.clearTimeout(timer)
  }, [landed, settled])

  if (pending) return 'placeholder'
  return landed === settled ? 'ready' : 'settling'
}
