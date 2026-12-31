import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, X } from 'lucide-react'
import { clsx } from 'clsx'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { MARK_CLASS } from '@memomori-app/shade/core/components/atoms/highlight-match'
import { SidePanelRow } from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { surfaceClass } from '@memomori-app/shade/core/components/atoms/surface'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

export const LISTED_MATCHES = 300

export type FindBarMatch = {
  key: string
  label?: string
  snippet: { pre: string; match: string; post: string }
}

export type FindBarProgress = {
  total: number
  current: number
  searching: boolean
}

function countOf(progress: FindBarProgress | null) {
  if (!progress) return ''
  const { total, current, searching } = progress
  if (total === 0) return searching ? 'Searching…' : 'No matches'
  const more = searching ? '+' : ''
  if (current < 0)
    return `${total}${more} ${total === 1 && !more ? 'match' : 'matches'}`
  return `${current + 1} of ${total}${more}`
}

export function FindBar({
  label,
  defaultQuery = '',
  focusSignal,
  progress,
  matches = [],
  onSubmit,
  onType,
  onStep,
  onPick,
  onClose,
}: {
  label: string
  defaultQuery?: string
  focusSignal?: number
  progress: FindBarProgress | null
  matches?: readonly FindBarMatch[]
  onSubmit: (query: string, backward: boolean) => void
  onType?: (query: string) => void
  onStep: (step: 1 | -1) => void
  onPick?: (index: number) => void
  onClose: () => void
}) {
  const [query, setQuery] = useState(defaultQuery)
  const [listOpen, setListOpen] = useState(true)
  const input = useRef<HTMLInputElement>(null)
  const total = progress?.total ?? 0
  const current = progress?.current ?? -1

  useEffect(() => {
    input.current?.focus()
    input.current?.select()
  }, [focusSignal])

  function submit(backward: boolean) {
    const text = query.trim()
    if (!text) return
    setListOpen(true)
    onSubmit(text, backward)
  }

  return (
    <div
      role="search"
      className="relative mx-auto w-full max-w-xl px-2 print:hidden"
    >
      <div
        className={clsx(
          surfaceClass(),
          'flex items-center gap-1 px-2 py-1.5 has-[input:focus-visible]:focus-ring',
        )}
      >
        <input
          ref={input}
          type="search"
          aria-label={label}
          placeholder={label}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            onType?.(event.target.value)
          }}
          onFocus={() => setListOpen(true)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              submit(event.shiftKey)
            } else if (event.key === 'Escape') {
              event.preventDefault()
              onClose()
            }
          }}
          className="min-w-0 flex-1 bg-transparent px-2 py-1 text-sm outline-none"
        />
        <span aria-live="polite" className="shrink-0 text-xs text-muted">
          {countOf(progress)}
        </span>
        <IconButton
          size="sm"
          label="Previous match"
          disabled={total === 0}
          onClick={() => onStep(-1)}
        >
          <ChevronUp />
        </IconButton>
        <IconButton
          size="sm"
          label="Next match"
          disabled={total === 0}
          onClick={() => onStep(1)}
        >
          <ChevronDown />
        </IconButton>
        <IconButton size="sm" label="Close find" onClick={onClose}>
          <X />
        </IconButton>
      </div>
      {listOpen && matches.length > 0 && (
        <ol
          aria-label="Matches"
          className={clsx(
            surfaceClass(),
            'absolute inset-x-2 top-full mt-1 flex max-h-64 flex-col gap-0.5 overflow-y-auto p-1',
          )}
        >
          {matches.slice(0, LISTED_MATCHES).map((match, i) => (
            <li key={match.key}>
              <SidePanelRow
                aria-current={i === current ? 'true' : undefined}
                onClick={() => {
                  setListOpen(false)
                  onPick?.(i)
                }}
              >
                <Stack as="span" gap={0.5}>
                  {match.label && (
                    <Text as="span" variant="caption">
                      {match.label}
                    </Text>
                  )}
                  <span className="line-clamp-2">
                    {match.snippet.pre}
                    <mark className={MARK_CLASS}>{match.snippet.match}</mark>
                    {match.snippet.post}
                  </span>
                </Stack>
              </SidePanelRow>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
