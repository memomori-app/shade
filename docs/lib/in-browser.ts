import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

export function useInBrowser<Value>(read: () => Value, before: Value) {
  return useSyncExternalStore(subscribe, read, () => before)
}
