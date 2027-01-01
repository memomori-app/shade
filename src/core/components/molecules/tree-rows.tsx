import type { ReactNode, Ref } from 'react'
import { clsx } from 'clsx'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import { useTreeNavigation } from '@memomori-app/shade/core/hooks/use-tree-navigation'
import { rowPaddingLeft } from '@memomori-app/shade/core/utils/tree-indent'

export function TreeRow({
  ref,
  depth,
  icon,
  selected,
  expanded,
  onSelect,
  onToggle,
  children,
}: {
  ref?: Ref<HTMLDivElement>
  depth: number
  icon: ReactNode
  selected: boolean
  expanded?: boolean
  onSelect: () => void
  onToggle?: () => void
  children: ReactNode
}) {
  return (
    <div
      ref={ref}
      role="treeitem"
      tabIndex={-1}
      aria-level={depth + 1}
      aria-selected={selected}
      aria-expanded={expanded}
      className={clsx(
        'flex cursor-pointer items-center gap-1 pr-2 py-1.5 pointer-coarse:py-2.5 text-sm select-none -outline-offset-2',
        selected
          ? 'bg-selected-surface text-foreground'
          : 'hover:bg-surface-active/60',
      )}
      style={{ paddingLeft: rowPaddingLeft(depth) }}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') onSelect()
        else if (
          onToggle &&
          event.key === (expanded ? 'ArrowLeft' : 'ArrowRight')
        )
          onToggle()
        else return
        event.preventDefault()
      }}
    >
      <span
        aria-hidden
        onClick={
          onToggle &&
          ((event) => {
            event.stopPropagation()
            onToggle()
          })
        }
        className={clsx(
          'flex items-center justify-center size-5 shrink-0 text-secondary rounded',
          onToggle && 'hover:bg-surface-active/80 hover:text-foreground',
        )}
      >
        {icon}
      </span>
      <span className="truncate">{children}</span>
    </div>
  )
}

export function TreeFrame({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div
      {...useTreeNavigation()}
      aria-label={label}
      className="max-h-[400px] min-h-[200px] overflow-auto rounded-md border border-line py-1"
    >
      {children}
    </div>
  )
}

function statusRowProps(depth: number | undefined) {
  return depth === undefined
    ? { className: 'px-3 py-2' }
    : { className: 'py-1', style: { paddingLeft: rowPaddingLeft(depth) } }
}

export function TreeLoadingRow({ depth }: { depth?: number }) {
  const { className, style } = statusRowProps(depth)
  return (
    <div className={clsx(className, 'text-muted')} style={style}>
      <Spinner size={12} />
    </div>
  )
}

export function TreeEmptyRow({
  depth,
  children,
}: {
  depth?: number
  children: ReactNode
}) {
  const { className, style } = statusRowProps(depth)
  return (
    <div className={clsx(className, 'text-xs text-faint italic')} style={style}>
      {children}
    </div>
  )
}
