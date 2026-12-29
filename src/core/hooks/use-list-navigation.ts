import { useEffect, useId, useRef } from 'react'

export function useListNavigation({
  count,
  active,
  onActiveChange,
  onPick,
}: {
  count: number
  active: number
  onActiveChange: (index: number) => void
  onPick: (index: number) => void
}) {
  const listRef = useRef<HTMLDivElement>(null)
  const id = useId()
  const optionId = (index: number) => `${id}-${index}`

  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' })
  }, [active, count])

  function onKeyDown(event: React.KeyboardEvent) {
    if (count === 0 || event.nativeEvent.isComposing) return
    if (event.key === 'ArrowDown') onActiveChange((active + 1) % count)
    else if (event.key === 'ArrowUp')
      onActiveChange(active <= 0 ? count - 1 : active - 1)
    else if (event.key === 'Enter' && active >= 0) onPick(active)
    else return
    event.preventDefault()
  }

  return {
    inputProps: {
      role: 'combobox',
      'aria-autocomplete': 'list',
      'aria-expanded': count > 0,
      'aria-controls': count > 0 ? id : undefined,
      'aria-activedescendant':
        count > 0 && active >= 0 ? optionId(active) : undefined,
      onKeyDown,
    },
    listProps: { ref: listRef, id, role: 'listbox' },
    optionProps: (index: number): ListOptionProps => ({
      id: optionId(index),
      role: 'option',
      'aria-selected': index === active,
      tabIndex: -1,
    }),
  } as const
}

export type ListOptionProps = {
  id: string
  role: 'option'
  'aria-selected': boolean
  tabIndex: number
}
