import { useEffect, useRef, useState } from 'react'
import { clsx } from 'clsx'

const sizes = {
  default: '-my-px px-1.5 py-1 text-base leading-none',
  sm: 'px-2 py-1 text-sm',
}

export function InlineEdit({
  defaultValue = '',
  onCommit,
  onCancel,
  disabled,
  selectOnFocus,
  placeholder,
  size = 'default',
  fill = false,
  'aria-label': ariaLabel,
}: {
  defaultValue?: string
  onCommit: (value: string) => void
  onCancel: () => void
  disabled?: boolean
  selectOnFocus?: boolean
  placeholder?: string
  size?: keyof typeof sizes
  fill?: boolean
  'aria-label'?: string
}) {
  const [value, setValue] = useState(defaultValue)
  const [committed, setCommitted] = useState(false)
  const [wasDisabled, setWasDisabled] = useState(disabled)
  const input = useRef<HTMLInputElement>(null)

  if (wasDisabled !== disabled) {
    setWasDisabled(disabled)
    if (!disabled) setCommitted(false)
  }

  useEffect(() => {
    if (!disabled) input.current?.focus()
  }, [disabled])

  function commit() {
    if (committed) return
    setCommitted(true)
    onCommit(value)
  }

  function abandon() {
    if (committed) return
    setCommitted(true)
    onCancel()
  }

  return (
    <input
      ref={input}
      autoFocus
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={abandon}
      onFocus={selectOnFocus ? (e) => e.target.select() : undefined}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          commit()
        } else if (e.key === 'Escape') {
          e.preventDefault()
          abandon()
        }
      }}
      disabled={disabled}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className={clsx(
        'min-w-0 max-w-full rounded border border-line-strong bg-surface-raised text-foreground',
        sizes[size],
        fill && 'flex-1',
      )}
    />
  )
}
