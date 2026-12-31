import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { clsx } from 'clsx'
import { highlightMatch } from '@memomori-app/shade/core/components/atoms/highlight-match'
import { Message } from '@memomori-app/shade/core/components/atoms/message'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { SearchInput } from '@memomori-app/shade/core/components/molecules/search-input'
import {
  SearchPalette,
  SearchPaletteFooter,
} from '@memomori-app/shade/core/components/molecules/search-palette'
import { useListNavigation } from '@memomori-app/shade/core/hooks/use-list-navigation'
import { headingsOf, pages } from '../lib/pages.ts'
import { splitHref } from '../lib/link.ts'

type Result = { href: string; title: string; detail: string }

const index: Result[] = pages.flatMap((page) => [
  { href: page.path, title: page.title, detail: page.description },
  ...headingsOf(page).map((heading) => ({
    href: `${page.path}#${heading.id}`,
    title: heading.text,
    detail: page.title,
  })),
])

function search(query: string) {
  const wanted = query.trim().toLowerCase()
  if (!wanted) return index.filter((result) => !result.href.includes('#'))
  const has = (text: string) => text.toLowerCase().includes(wanted)
  return [
    ...index.filter((result) => has(result.title)),
    ...index.filter((result) => !has(result.title) && has(result.detail)),
  ].slice(0, 20)
}

export function SearchDialog({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  return (
    <SearchPalette label="Search the docs" open={open} onClose={onClose}>
      <Results onClose={onClose} />
    </SearchPalette>
  )
}

function Results({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const results = search(query)
  const pick = (index: number) => {
    onClose()
    const target = splitHref(results[index]!.href)
    void navigate(target).then(() =>
      document.getElementById(target.hash ?? '')?.scrollIntoView(),
    )
  }
  const { inputProps, listProps, optionProps } = useListNavigation({
    count: results.length,
    active,
    onActiveChange: setActive,
    onPick: pick,
  })

  return (
    <>
      <SearchInput
        label="Search the docs"
        placeholder="Search the docs"
        {...inputProps}
        value={query}
        onChange={(next) => {
          setQuery(next)
          setActive(0)
        }}
      />
      {results.length > 0 ? (
        <div
          {...listProps}
          aria-label="Results"
          className="flex min-h-0 flex-col overflow-y-auto border-t border-line p-2"
        >
          {results.map((result, index) => (
            <button
              key={result.href}
              type="button"
              {...optionProps(index)}
              onMouseMove={() => setActive(index)}
              onClick={() => pick(index)}
              className={clsx(
                'flex w-full cursor-pointer flex-col gap-0.5 rounded-lg px-3 py-2 text-left',
                index === active && 'bg-surface-hover',
              )}
            >
              <Text as="span" truncate>
                {highlightMatch(result.title, query.trim())}
              </Text>
              <Text as="span" variant="caption" truncate>
                {result.detail}
              </Text>
            </button>
          ))}
        </div>
      ) : (
        <Message title="No matches." />
      )}
      <SearchPaletteFooter results={results.length} />
    </>
  )
}
