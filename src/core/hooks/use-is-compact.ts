import { useSyncExternalStore } from 'react'
import { createMediaQuery } from '@memomori-app/shade/core/lib/media-query'

const LG_BREAKPOINT = 1024

const mobile = createMediaQuery(`(max-width: ${LG_BREAKPOINT - 1}px)`)
const touchDevice = createMediaQuery('(pointer: coarse)')

export function isCompactViewport() {
  return mobile.getSnapshot()
}

export function useIsCompact() {
  return useSyncExternalStore(mobile.subscribe, mobile.getSnapshot)
}

export function useIsTouchDevice() {
  return useSyncExternalStore(touchDevice.subscribe, touchDevice.getSnapshot)
}
