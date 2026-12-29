import type { KeyboardEvent, ReactNode } from 'react'
import { clsx } from 'clsx'
import { Folder, FolderOpen } from 'lucide-react'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import { SearchInput } from '@memomori-app/shade/core/components/molecules/search-input'
import {
  SearchPaletteFooter,
  type KeyHint,
} from '@memomori-app/shade/core/components/molecules/search-palette'
import {
  useListNavigation,
  type ListOptionProps,
} from '@memomori-app/shade/core/hooks/use-list-navigation'

export type FolderPickerRow = {
  id: string
  label: ReactNode
  detail?: ReactNode
  tag?: ReactNode
  icon?: ReactNode
  depth?: number
  expanded?: boolean
  busy?: boolean
  disabled?: boolean
}

export function FolderPicker<Row extends FolderPickerRow>({
  label,
  listLabel,
  placeholder,
  query,
  onQueryChange,
  searching = false,
  tree = false,
  rows,
  activeId,
  onActiveChange,
  onPick,
  onToggle,
  hints,
  results,
  children,
}: {
  label: string
  listLabel: string
  placeholder: string
  query: string
  onQueryChange: (query: string) => void
  searching?: boolean
  tree?: boolean
  rows: readonly Row[]
  activeId: string | null
  onActiveChange: (id: string) => void
  onPick: (row: Row) => void
  onToggle: (row: Row) => void
  hints: readonly KeyHint[]
  results?: number
  children?: ReactNode
}) {
  const activeIndex = rows.findIndex((row) => row.id === activeId)

  function pick(row: Row) {
    if (!row.disabled) onPick(row)
  }

  const { inputProps, listProps, optionProps } = useListNavigation({
    count: rows.length,
    active: activeIndex,
    onActiveChange: (index) => onActiveChange(rows[index].id),
    onPick: (index) => pick(rows[index]),
  })

  function stepSideways(key: string): boolean {
    const row = rows[activeIndex]
    if (!row) return false
    if (key === 'ArrowRight') {
      if (row.expanded === false) onToggle(row)
      else if (row.expanded && depthOf(rows[activeIndex + 1]) > depthOf(row))
        onActiveChange(rows[activeIndex + 1].id)
      return true
    }
    if (row.expanded) {
      onToggle(row)
      return true
    }
    const parent = rows
      .slice(0, activeIndex)
      .findLast((above) => depthOf(above) < depthOf(row))
    if (parent) onActiveChange(parent.id)
    return true
  }

  function handleKeyDown(event: KeyboardEvent) {
    const sideways = event.key === 'ArrowRight' || event.key === 'ArrowLeft'
    const modified =
      event.ctrlKey || event.metaKey || event.altKey || event.shiftKey
    if (tree && query === '' && sideways && !modified) {
      if (stepSideways(event.key)) event.preventDefault()
      return
    }
    if (event.key === 'Enter' && event.repeat) {
      event.preventDefault()
      return
    }
    inputProps.onKeyDown(event)
  }

  return (
    <>
      <SearchInput
        label={label}
        placeholder={placeholder}
        value={query}
        loading={searching}
        onChange={onQueryChange}
        {...inputProps}
        aria-haspopup={tree ? 'tree' : 'listbox'}
        onKeyDown={handleKeyDown}
      />
      <div className="flex flex-col flex-1 min-h-0 overflow-y-auto p-2 border-t border-line">
        {rows.length > 0 && (
          <div
            {...listProps}
            role={tree ? 'tree' : 'listbox'}
            aria-label={listLabel}
          >
            {rows.map((row, index) => (
              <PickerRow
                key={row.id}
                row={row}
                tree={tree}
                active={index === activeIndex}
                option={optionProps(index)}
                onActivate={() => onActiveChange(row.id)}
                onPick={() => pick(row)}
                onToggle={() => onToggle(row)}
              />
            ))}
          </div>
        )}
        {children}
      </div>
      <SearchPaletteFooter hints={hints} results={results} />
    </>
  )
}

function depthOf(row: FolderPickerRow | undefined): number {
  return row?.depth ?? 0
}

const INDENT_REM = 1.25
const ROW_PAD_REM = 0.75

function PickerRow({
  row,
  tree,
  active,
  option,
  onActivate,
  onPick,
  onToggle,
}: {
  row: FolderPickerRow
  tree: boolean
  active: boolean
  option: ListOptionProps
  onActivate: () => void
  onPick: () => void
  onToggle: () => void
}) {
  const { label, detail, tag, icon, expanded, busy, disabled } = row
  const toggles = expanded !== undefined
  const FolderIcon = expanded ? FolderOpen : Folder

  return (
    <div
      {...option}
      {...(tree && {
        role: 'treeitem',
        'aria-level': depthOf(row) + 1,
        'aria-expanded': expanded,
      })}
      aria-disabled={disabled || undefined}
      aria-busy={busy || undefined}
      onMouseMove={() => {
        if (!active) onActivate()
      }}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onPick}
      className={clsx(
        'flex items-center gap-2 w-full shrink-0 pr-3 py-2 rounded-lg text-sm select-none transition-colors duration-100',
        active && 'bg-surface-hover',
        disabled ? 'cursor-default text-muted' : 'cursor-pointer',
      )}
      style={{
        paddingLeft: `${depthOf(row) * INDENT_REM + ROW_PAD_REM}rem`,
      }}
    >
      <span
        aria-hidden
        data-toggle={toggles || undefined}
        onClick={
          toggles
            ? (event) => {
                event.stopPropagation()
                onToggle()
              }
            : undefined
        }
        className={clsx(
          'flex items-center justify-center size-5 shrink-0 rounded text-faint',
          toggles &&
            'cursor-pointer hover:bg-surface-active/80 hover:text-foreground',
        )}
      >
        {busy ? <Spinner size={14} /> : (icon ?? <FolderIcon size={14} />)}
      </span>
      <span className="min-w-0 truncate">{label}</span>
      <span className="flex-1 min-w-0 truncate text-xs text-faint">
        {detail}
      </span>
      {tag && <span className="shrink-0 text-xs text-faint">{tag}</span>}
    </div>
  )
}
