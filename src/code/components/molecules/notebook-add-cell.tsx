import { Code, Type } from 'lucide-react'
import type { NotebookCellKind } from '@memomori-app/shade/code/lib/notebook'
import { Button } from '@memomori-app/shade/core/components/atoms/button'

export function NotebookAddCell({
  onAdd,
}: {
  onAdd: (kind: NotebookCellKind) => void
}) {
  return (
    <div className="mt-4 flex gap-2 @2xl:pl-12">
      <Button
        size="sm"
        variant="outline"
        icon={<Code />}
        onClick={() => onAdd('code')}
      >
        Code
      </Button>
      <Button
        size="sm"
        variant="outline"
        icon={<Type />}
        onClick={() => onAdd('text')}
      >
        Text
      </Button>
    </div>
  )
}
