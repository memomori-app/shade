import { useRef } from 'react'
import { clsx } from 'clsx'
import { InlineEdit } from '@memomori-app/shade/core/components/atoms/inline-edit'
import {
  getBaseName,
  getExtension,
  stripExtension,
  withExtension,
} from '@memomori-app/shade/core/utils/path'

export function RenameInput({
  name,
  keepExtension = false,
  selectStem = false,
  fill,
  onSubmit,
  onCancel,
}: {
  name: string
  keepExtension?: boolean
  selectStem?: boolean
  fill?: boolean
  onSubmit: (name: string) => void
  onCancel: () => void
}) {
  const settled = useRef(false)
  const base = keepExtension ? getBaseName(name) : name
  const extension = keepExtension ? getExtension(base) : ''
  const original = keepExtension ? stripExtension(base) : base

  function handleFocus({ target }: React.FocusEvent) {
    if (!selectStem || settled.current) return
    if (!(target instanceof HTMLInputElement)) return
    settled.current = true
    requestAnimationFrame(() =>
      target.setSelectionRange(0, stripExtension(base).length),
    )
  }

  return (
    <span
      className={clsx('inline-flex items-center min-w-0', fill && 'flex-1')}
      onClick={(e) => e.stopPropagation()}
      onFocus={handleFocus}
    >
      <InlineEdit
        defaultValue={original}
        aria-label={`Rename ${base}`}
        selectOnFocus
        onCommit={(value) => {
          const trimmed = value.trim()
          const renamed = withExtension(trimmed, extension)
          if (!trimmed || trimmed === original || renamed === base) onCancel()
          else onSubmit(renamed)
        }}
        onCancel={onCancel}
        fill={fill}
      />
      {extension && (
        <span className="ml-1.5 shrink-0 select-none text-base text-muted">
          {extension}
        </span>
      )}
    </span>
  )
}
