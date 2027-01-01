import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { clsx } from 'clsx'
import { FileText, Hash } from 'lucide-react'
import { highlightMatch } from '@memomori-app/shade/core/components/atoms/highlight-match'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { SearchInput } from '@memomori-app/shade/core/components/molecules/search-input'
import {
  SearchPalette,
  SearchPaletteFooter,
} from '@memomori-app/shade/core/components/molecules/search-palette'
import { useListNavigation } from '@memomori-app/shade/core/hooks/use-list-navigation'
import type { Result } from '../lib/search.ts'
import { pages } from '../lib/site-map.ts'
import { splitHref } from '../lib/link.ts'

type Engine = typeof import('../lib/search.ts')

const everyPage: Result[] = pages.map((page) => ({
  href: page.path,
  title: page.title,
  heading: '',
  text: page.description,
  words: [],
}))

export function SearchDialog({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  return (
    <SearchPalette label="Search docs" open={open} onClose={onClose}>
      <Results onClose={onClose} />
    </SearchPalette>
  )
}

function useEngine() {
  const [engine, setEngine] = useState<Engine | 'loading' | 'failed'>('loading')
  useEffect(() => {
    import('../lib/search.ts').then(setEngine, () => setEngine('failed'))
  }, [])
  return engine
}

function Results({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const engine = useEngine()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const ready = typeof engine === 'object'
  const typed = query.trim() !== ''
  const found = typed && ready ? engine.search(query) : []
  const results = typed ? found : everyPage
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
        label="Search docs"
        placeholder="Search docs"
        loading={typed && engine === 'loading'}
        {...inputProps}
        value={query}
        onChange={(next) => {
          setQuery(next)
          setActive(0)
        }}
      />
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-2 pb-2">
        {!typed && (
          <div aria-hidden className="px-3 pt-1 pb-1.5">
            <Text variant="overline">Pages</Text>
          </div>
        )}
        {results.length > 0 && (
          <div {...listProps} aria-label={typed ? 'Results' : 'Pages'}>
            {results.map((result, index) => (
              <button
                key={result.href}
                type="button"
                {...optionProps(index)}
                onMouseMove={() => setActive(index)}
                onClick={() => pick(index)}
                className={clsx(
                  'flex w-full cursor-pointer flex-col gap-1 rounded-lg px-3 py-2 text-left',
                  index === active && 'bg-surface-hover',
                )}
              >
                <ResultText {...result} />
              </button>
            ))}
          </div>
        )}
        {typed && ready && results.length === 0 && (
          <div className="px-3 py-8 text-center">
            <Text variant="description">No matches found.</Text>
          </div>
        )}
        {typed && engine === 'failed' && (
          <div role="alert" className="px-3 py-8 text-center">
            <Text variant="error">
              Search failed. Reload the page to try again.
            </Text>
          </div>
        )}
      </div>
      <SearchPaletteFooter results={found.length} />
    </>
  )
}

function ResultText({ title, heading, text, words }: Result) {
  const Icon = heading ? Hash : FileText
  return (
    <>
      <span className="flex w-full min-w-0 items-center gap-2">
        <Icon size={14} className="shrink-0 text-faint" />
        <Text as="span" truncate>
          {highlightMatch(heading || title, words)}
        </Text>
        {heading && (
          <span className="min-w-0 flex-1 truncate text-xs text-faint">
            {title}
          </span>
        )}
      </span>
      {text && (
        <span className="flex w-full pl-5.5">
          <Text as="span" variant="caption" truncate>
            {highlightMatch(text, words)}
          </Text>
        </span>
      )}
    </>
  )
}
