import { SheetActions } from '@memomori-app/shade/core/components/atoms/sheet'
import type { ActionSource } from '@memomori-app/shade/file/state/contexts/row-sheet-context'

export function RowSheetItems({
  getActions,
  onClose,
}: {
  getActions: ActionSource
  onClose: () => void
}) {
  return (
    <SheetActions
      actions={getActions()}
      onSelect={(action) => {
        onClose()
        getActions()
          .find((a) => a.key === action.key)
          ?.onClick()
      }}
    />
  )
}
