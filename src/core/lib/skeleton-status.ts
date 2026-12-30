const HANDOFF_MS = 100
let shownSince = 0
let hiddenAt = -Infinity

function timelineNow() {
  return Number(document.timeline.currentTime)
}

function joinTimeline(el: HTMLDivElement) {
  const now = timelineNow()
  if (now - hiddenAt > HANDOFF_MS) shownSince = now
  for (const animation of el.getAnimations({ subtree: true })) {
    if (!(animation instanceof CSSAnimation)) continue
    animation.startTime =
      animation.animationName === 'skeleton-shimmer' ? 0 : shownSince
  }
  return () => {
    hiddenAt = timelineNow()
  }
}

export const skeletonStatus = {
  ref: joinTimeline,
  role: 'status',
  'aria-busy': true,
  'aria-label': 'Loading',
} as const
