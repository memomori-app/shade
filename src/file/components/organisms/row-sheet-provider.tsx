import { useResetOn } from '@memomori-app/shade/core/hooks/use-reset-on'
import { useMemo, useState, type ReactNode } from 'react'
import { Sheet } from '@memomori-app/shade/core/components/atoms/sheet'
import { RowSheetItems } from '@memomori-app/shade/file/components/molecules/row-sheet-items'
import {
  RowSheetContext,
  type ActionSource,
  type RowSheetController,
  type RowSheetHeading,
} from '@memomori-app/shade/file/state/contexts/row-sheet-context'

export function RowSheetProvider({
  scope,
  children,
}: {
  scope: string
  children: ReactNode
}) {
  const [source, setSource] = useState<ActionSource | null>(null)
  const [heading, setHeading] = useState<RowSheetHeading>({})
  const close = () => setSource(null)
  const controller = useMemo<RowSheetController>(
    () => ({
      open: (next, shown = {}) => {
        setHeading(shown)
        setSource(() => next)
      },
    }),
    [],
  )
  useResetOn(scope, close)

  return (
    <RowSheetContext value={controller}>
      {children}
      <Sheet
        side="bottom"
        open={source !== null}
        onOpenChange={(o) => !o && close()}
        {...heading}
      >
        {source && <RowSheetItems getActions={source} onClose={close} />}
      </Sheet>
    </RowSheetContext>
  )
}
