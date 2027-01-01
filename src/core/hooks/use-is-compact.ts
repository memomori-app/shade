import { useSyncExternalStore } from 'react'
import { createMediaQuery } from '@memomori-app/shade/core/lib/media-query'

const compact = createMediaQuery(
  '(width < 46.5rem), (width < 64rem) and (height < 37.5rem)',
)
const touchDevice = createMediaQuery('(pointer: coarse)')

export function isCompactViewport() {
  return compact.getSnapshot()
}

export function isTouchDevice() {
  return touchDevice.getSnapshot()
}

export function useIsCompact() {
  return useSyncExternalStore(compact.subscribe, compact.getSnapshot)
}

export function useIsTouchDevice() {
  return useSyncExternalStore(touchDevice.subscribe, touchDevice.getSnapshot)
}
