import { useSyncExternalStore } from 'react'
import {
  getColorScheme,
  subscribeTheme,
} from '@memomori-app/shade/core/lib/theme'

export function useColorScheme() {
  return useSyncExternalStore(subscribeTheme, getColorScheme)
}
