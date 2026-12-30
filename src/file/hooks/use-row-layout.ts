import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'

export const ROW_HEIGHT = { wide: 48, narrow: 56, phone: 64 } as const

export type RowLayout = keyof typeof ROW_HEIGHT

export function useRowLayout(narrow = false): RowLayout {
  if (useIsCompact()) return 'phone'
  return narrow ? 'narrow' : 'wide'
}
