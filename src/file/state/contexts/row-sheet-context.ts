import { createContext, useContext } from 'react'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

export type ActionSource = () => MenuAction[]

export type RowSheetController = {
  open: (source: ActionSource) => void
}

export const RowSheetContext = createContext<RowSheetController | null>(null)

export function useRowSheet(): RowSheetController {
  const sheet = useContext(RowSheetContext)
  if (!sheet) throw new Error('Missing RowSheetProvider')
  return sheet
}
