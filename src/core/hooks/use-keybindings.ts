import { useSyncExternalStore } from 'react'
import {
  keybindings,
  subscribeKeybindings,
} from '@memomori-app/shade/core/lib/shortcuts'

export function useKeybindings() {
  return useSyncExternalStore(subscribeKeybindings, keybindings, keybindings)
}
