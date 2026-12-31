const HANDOFF_MS = 100
const ENTER_DELAY_MS = 120
const SHIMMER_MS = 2400
let shownSince = 0
let hiddenAt = -Infinity

function joinTimeline(el: HTMLDivElement) {
  const now = performance.now()
  if (now - hiddenAt > HANDOFF_MS) shownSince = now
  el.style.setProperty(
    '--skeleton-enter-delay',
    `${ENTER_DELAY_MS - (now - shownSince)}ms`,
  )
  el.style.setProperty('--skeleton-shimmer-delay', `${-(now % SHIMMER_MS)}ms`)
  return () => {
    hiddenAt = performance.now()
  }
}

export const skeletonStatus = {
  ref: joinTimeline,
  role: 'status',
  'aria-busy': true,
  'aria-label': 'Loading',
} as const
