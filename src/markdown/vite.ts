import type { PluginOption } from 'vite'
import { emojiAssets } from '../core/vite.ts'

/**
 * What the emoji picker and the Markdown worker need from the app's build.
 */
export function shade(): PluginOption[] {
  return [
    // ESM workers resolve the same way in the dev server and the bundle.
    { name: 'shade-worker', config: () => ({ worker: { format: 'es' } }) },
    emojiAssets(),
  ]
}
