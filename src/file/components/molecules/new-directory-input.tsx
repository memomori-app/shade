import { Folder } from 'lucide-react'
import { InlineEdit } from '@memomori-app/shade/core/components/atoms/inline-edit'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import { rowPaddingLeft } from '@memomori-app/shade/core/utils/tree-indent'

export function NewDirectoryInput({
  depth,
  pending,
  onSubmit,
  onCancel,
}: {
  depth: number
  pending: boolean
  onSubmit: (name: string) => void
  onCancel: () => void
}) {
  return (
    <div
      className="flex items-center gap-1 pr-2 py-1.5 text-sm"
      style={{ paddingLeft: rowPaddingLeft(depth) }}
    >
      <span className="flex items-center justify-center size-5 shrink-0 text-secondary">
        <Folder size={16} />
      </span>
      <InlineEdit
        placeholder="New directory"
        disabled={pending}
        onCommit={(value) => {
          const trimmed = value.trim()
          if (trimmed) onSubmit(trimmed)
          else onCancel()
        }}
        onCancel={onCancel}
        size="sm"
        fill
      />
      {pending && <Spinner size={12} />}
    </div>
  )
}
