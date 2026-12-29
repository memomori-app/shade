import { useState } from 'react'
import { clsx } from 'clsx'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { Message } from '@memomori-app/shade/core/components/atoms/message'
import { highlightMatch } from '@memomori-app/shade/core/components/atoms/highlight-match'
import { SearchInput } from '@memomori-app/shade/core/components/molecules/search-input'
import {
  SearchPalette,
  SearchPaletteFooter,
} from '@memomori-app/shade/core/components/molecules/search-palette'
import { useListNavigation } from '@memomori-app/shade/core/hooks/use-list-navigation'

const notes = [
  {
    path: 'trips/ferry times.md',
    lines: ['Summer timetable', 'The last ferry leaves at 21:40'],
  },
  {
    path: 'trips/a folder with a long name/and a ferry note whose own name does not fit on one line either.md',
    lines: ['Buy the ticket on the pier'],
  },
  {
    path: 'garden/watering.md',
    lines: ['Water the fern every other day', 'Skip a day after rain'],
  },
  { path: 'garden/fern.md', lines: ['Repotted in March'] },
  { path: 'journal.md', lines: ['Took the ferry, then walked home'] },
]

function search(query: string) {
  const wanted = query.trim().toLowerCase()
  if (!wanted) return []
  return notes.flatMap(({ path, lines }) => {
    const matches = lines.flatMap((line, i) =>
      line.toLowerCase().includes(wanted) ? [{ lineNumber: i + 1, line }] : [],
    )
    return matches.length > 0 || path.toLowerCase().includes(wanted)
      ? [{ path, matches }]
      : []
  })
}

function Results({
  defaultQuery,
  onOpen,
}: {
  defaultQuery: string
  onOpen: (path: string) => void
}) {
  const [query, setQuery] = useState(defaultQuery)
  const [active, setActive] = useState(0)
  const results = search(query)
  const { inputProps, listProps, optionProps } = useListNavigation({
    count: results.length,
    active,
    onActiveChange: setActive,
    onPick: (index) => onOpen(results[index].path),
  })

  return (
    <>
      <SearchInput
        label="Search files"
        {...inputProps}
        value={query}
        onChange={(next) => {
          setQuery(next)
          setActive(0)
        }}
      />
      {results.length > 0 && (
        <div
          {...listProps}
          aria-label="Results"
          className="flex min-h-0 flex-col overflow-y-auto border-t border-line p-2"
        >
          {results.map(({ path, matches }, index) => (
            <button
              key={path}
              type="button"
              {...optionProps(index)}
              onMouseMove={() => setActive(index)}
              onClick={() => onOpen(path)}
              className={clsx(
                'flex w-full flex-col gap-1 rounded-lg px-3 py-2 text-left',
                index === active && 'bg-surface-hover',
              )}
            >
              <Text as="span" truncate>
                {highlightMatch(path, query.trim())}
              </Text>
              {matches.map(({ lineNumber, line }) => (
                <Text key={lineNumber} as="span" variant="caption" truncate>
                  {highlightMatch(line, query.trim())}
                </Text>
              ))}
            </button>
          ))}
        </div>
      )}
      {query.trim() && results.length === 0 && <Message title="No matches." />}
      <SearchPaletteFooter results={results.length} />
    </>
  )
}

function PaletteStory({
  open,
  defaultQuery,
  onOpenChange,
  onOpen,
}: {
  open: boolean
  defaultQuery: string
  onOpenChange: (open: boolean) => void
  onOpen: (path: string) => void
}) {
  const close = () => onOpenChange(false)
  return (
    <>
      <Button variant="outline" onClick={() => onOpenChange(true)}>
        Search
      </Button>
      <SearchPalette label="Search files" open={open} onClose={close}>
        <Results
          defaultQuery={defaultQuery}
          onOpen={(path) => {
            onOpen(path)
            close()
          }}
        />
      </SearchPalette>
    </>
  )
}

const meta = {
  title: 'Molecules/SearchPalette',
  component: PaletteStory,
  args: {
    open: true,
    defaultQuery: 'ferry',
    onOpenChange: fn(),
    onOpen: fn(),
  },
  argTypes: { defaultQuery: { control: false } },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>()
    return (
      <PaletteStory
        {...args}
        onOpenChange={(open) => {
          args.onOpenChange(open)
          updateArgs({ open })
        }}
      />
    )
  },
} satisfies Meta<typeof PaletteStory>

export default meta
type Story = StoryObj<typeof meta>

export const WithResults: Story = {}
export const Empty: Story = { args: { defaultQuery: '' } }
export const NoMatches: Story = { args: { defaultQuery: 'giraffe' } }
