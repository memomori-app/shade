import { useRef } from 'react'

const TYPEAHEAD_MS = 500

function rowsOf(tree: HTMLElement) {
  return [...tree.querySelectorAll<HTMLElement>('[role="treeitem"]')]
}

const levelOf = (row: HTMLElement) => Number(row.getAttribute('aria-level'))

const nameOf = (row: HTMLElement) =>
  (row.textContent ?? '').trim().toLocaleLowerCase()

function skipTreeOnTabBack(tree: HTMLElement) {
  tree.tabIndex = -1
  setTimeout(() => {
    tree.tabIndex = 0
  })
}

export function useTreeNavigation() {
  const typed = useRef({ text: '', at: -Infinity })

  function findTyped(
    rows: HTMLElement[],
    current: number,
    event: React.KeyboardEvent,
  ) {
    const { text, at } = typed.current
    const key = event.key.toLocaleLowerCase()
    const started = event.timeStamp - at < TYPEAHEAD_MS
    const wanted = started ? text + key : key
    typed.current = { text: wanted, at: event.timeStamp }
    const from = wanted.length > 1 ? current : current + 1
    return [...rows.slice(from), ...rows.slice(0, from)].find((row) =>
      nameOf(row).startsWith(wanted),
    )
  }

  function target(event: React.KeyboardEvent<HTMLElement>, row: HTMLElement) {
    const rows = rowsOf(event.currentTarget)
    const index = rows.indexOf(row)
    const level = levelOf(row)
    const next = rows[index + 1]
    switch (event.key) {
      case 'ArrowDown':
        return next
      case 'ArrowUp':
        return rows[index - 1]
      case 'Home':
        return rows[0]
      case 'End':
        return rows.at(-1)
      case 'ArrowRight':
        return next && levelOf(next) > level ? next : undefined
      case 'ArrowLeft':
        return rows
          .slice(0, index)
          .reverse()
          .find((above) => levelOf(above) < level)
      default:
        return event.key.length === 1
          ? findTyped(rows, index, event)
          : undefined
    }
  }

  return {
    role: 'tree',
    tabIndex: 0,
    onFocus(event: React.FocusEvent<HTMLElement>) {
      const tree = event.currentTarget
      if (event.target !== tree) return
      const row =
        tree.querySelector<HTMLElement>('[aria-selected="true"]') ??
        rowsOf(tree)[0]
      row?.focus()
    },
    onKeyDown(event: React.KeyboardEvent<HTMLElement>) {
      const row = event.target as HTMLElement
      if (event.defaultPrevented || row.role !== 'treeitem') return
      if (event.key === 'Tab') {
        if (event.shiftKey) skipTreeOnTabBack(event.currentTarget)
        return
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const next = target(event, row)
      if (!next) return
      event.preventDefault()
      next.focus()
    },
  } as const
}
