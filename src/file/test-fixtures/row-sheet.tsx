import type { ReactNode } from 'react'
import {
  RowSheetContext,
  type RowSheetController,
} from '@memomori-app/shade/file/state/contexts/row-sheet-context'

const closedSheet: RowSheetController = { open: () => {} }

export function TestRowSheetProvider({ children }: { children: ReactNode }) {
  return <RowSheetContext value={closedSheet}>{children}</RowSheetContext>
}
