import { useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Search,
} from 'lucide-react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { surfaceClass } from '@memomori-app/shade/core/components/atoms/surface'
import { Divider } from '@memomori-app/shade/core/components/atoms/divider'

export type ReaderStep = {
  label: string
  disabled?: boolean
  onClick: () => void
}

const ARROWS = {
  vertical: [ChevronUp, ChevronDown],
  horizontal: [ChevronLeft, ChevronRight],
}

export function PositionInput({
  label,
  value,
  size,
  numeric = false,
  prefix,
  suffix,
  title,
  onCommit,
}: {
  label: string
  value: string
  size: number
  numeric?: boolean
  prefix?: string
  suffix: string
  title?: string
  onCommit: (typed: string) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)

  function commit() {
    if (draft === null) return
    setDraft(null)
    onCommit(draft)
  }

  return (
    <label
      title={title}
      className="flex items-center gap-1 px-1 text-xs text-muted tabular-nums"
    >
      {prefix && <span aria-hidden>{prefix}</span>}
      <input
        aria-label={label}
        inputMode={numeric ? 'numeric' : undefined}
        value={draft ?? value}
        onFocus={(event) => event.target.select()}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            commit()
          } else if (event.key === 'Escape') {
            event.preventDefault()
            flushSync(() => setDraft(null))
            event.currentTarget.blur()
          }
        }}
        style={{ width: `${size + 1}ch` }}
        className="rounded bg-transparent py-0.5 text-center text-sm text-foreground outline-none hover:bg-tint/[0.08]"
      />
      <span aria-hidden>{suffix}</span>
    </label>
  )
}

export function PositionField({
  value,
  min,
  max,
  onCommit,
  ...rest
}: {
  label: string
  value: number
  min: number
  max: number
  prefix?: string
  suffix: string
  title?: string
  onCommit: (value: number) => void
}) {
  return (
    <PositionInput
      {...rest}
      value={String(value)}
      size={String(max).length}
      numeric
      onCommit={(typed) => {
        const number = Number.parseInt(typed, 10)
        if (Number.isFinite(number))
          onCommit(Math.min(Math.max(number, min), max))
      }}
    />
  )
}

export function ReaderToolbar({
  label,
  axis,
  previous,
  next,
  position,
  find,
  leading,
  children,
}: {
  label: string
  axis: keyof typeof ARROWS
  previous: ReaderStep
  next: ReaderStep
  position: ReactNode
  find?: ReaderStep
  leading?: ReactNode
  children?: ReactNode
}) {
  const [Previous, Next] = ARROWS[axis]

  return (
    <div
      role="toolbar"
      aria-label={label}
      className={`${surfaceClass({ pill: true })} mx-auto flex max-w-full items-center gap-0.5 px-1.5 py-1`}
    >
      {leading}
      <IconButton
        size="sm"
        label={previous.label}
        disabled={previous.disabled}
        onClick={previous.onClick}
      >
        <Previous />
      </IconButton>
      {position}
      <IconButton
        size="sm"
        label={next.label}
        disabled={next.disabled}
        onClick={next.onClick}
      >
        <Next />
      </IconButton>
      {find && (
        <>
          <Divider orientation="vertical" />
          <IconButton size="sm" label={find.label} onClick={find.onClick}>
            <Search />
          </IconButton>
        </>
      )}
      {children && (
        <>
          <Divider orientation="vertical" />
          {children}
        </>
      )}
    </div>
  )
}
