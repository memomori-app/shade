import { ArrowDown, ArrowDownWideNarrow, ArrowUp } from 'lucide-react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { ActionMenu } from '@memomori-app/shade/core/components/molecules/action-menu'
import type { SortDirection } from '@memomori-app/shade/file/state/domain/columns'

export type ListSort<Field extends string = string> = {
  options: readonly { label: string; field: Field }[]
  field: Field
  direction: SortDirection
  onSort: (field: Field) => void
}

export function SortMenu<Field extends string>({
  options,
  field,
  direction,
  onSort,
}: ListSort<Field>) {
  const Arrow = direction === 'asc' ? ArrowUp : ArrowDown
  const sorted = options.find((option) => option.field === field)

  return (
    <ActionMenu
      title="Sort by"
      actions={options.map((option) => ({
        key: option.field,
        label: option.label,
        icon: null,
        current: option.field === field,
        trailing:
          option.field === field ? (
            <Arrow
              size={16}
              aria-label={direction === 'asc' ? 'Ascending' : 'Descending'}
            />
          ) : undefined,
        onClick: () => onSort(option.field),
      }))}
      trigger={
        <IconButton
          size="toolbar"
          tone="muted"
          label="Sort"
          title={sorted ? `Sort: ${sorted.label}` : 'Sort'}
        />
      }
      triggerContent={<ArrowDownWideNarrow />}
    />
  )
}
