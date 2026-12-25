import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { highlightMatch } from '@memomori-app/shade/core/components/atoms/highlight-match'
import {
  FindBar,
  type FindBarMatch,
} from '@memomori-app/shade/core/components/molecules/find-bar'

const matches: FindBarMatch[] = Array.from({ length: 400 }, (_, i) => ({
  key: String(i),
  label: `Page ${i + 1}`,
  snippet: {
    pre: 'the quick brown ',
    match: 'fox',
    post: ' jumps over the lazy dog and keeps running well past the edge',
  },
}))

const meta = {
  title: 'Molecules/FindBar',
  component: FindBar,
  args: {
    label: 'Find in the PDF',
    progress: null,
    matches: [],
    onSubmit: fn(),
    onStep: fn(),
    onPick: fn(),
    onClose: fn(),
  },
} satisfies Meta<typeof FindBar>

export default meta
type Story = StoryObj<typeof meta>

const paragraphs = [
  'Water the fern every other day, and the basil when its leaves droop.',
  'The fern sits in the shade. Move it back if the sun reaches the pot.',
  'Mix the soil for the basil with sand, so water runs through it.',
  'Cut the basil above a pair of leaves. It grows two stems from there.',
]

function findAll(query: string): FindBarMatch[] {
  const wanted = query.trim().toLowerCase()
  if (!wanted) return []
  return paragraphs.flatMap((text, paragraph) => {
    const found: FindBarMatch[] = []
    let at = text.toLowerCase().indexOf(wanted)
    while (at !== -1) {
      const end = at + wanted.length
      found.push({
        key: `${paragraph}:${at}`,
        label: `Paragraph ${paragraph + 1}`,
        snippet: {
          pre: text.slice(0, at),
          match: text.slice(at, end),
          post: text.slice(end),
        },
      })
      at = text.toLowerCase().indexOf(wanted, end)
    }
    return found
  })
}

export const InText: Story = {
  args: { label: 'Find in the note', defaultQuery: 'basil' },
  render: function Render(args) {
    const [open, setOpen] = useState(true)
    const [query, setQuery] = useState(args.defaultQuery ?? '')
    const [current, setCurrent] = useState(0)
    const found = findAll(query)
    const step = (by: number) =>
      setCurrent((current + by + found.length) % Math.max(found.length, 1))
    return (
      <>
        {open ? (
          <FindBar
            {...args}
            defaultQuery={query}
            progress={
              query.trim()
                ? { total: found.length, current, searching: false }
                : null
            }
            matches={found}
            onType={(next) => {
              setQuery(next)
              setCurrent(0)
            }}
            onSubmit={(_, backward) => step(backward ? -1 : 1)}
            onStep={step}
            onPick={setCurrent}
            onClose={() => setOpen(false)}
          />
        ) : (
          <Button variant="outline" onClick={() => setOpen(true)}>
            Find
          </Button>
        )}
        <div className="mx-auto mt-72 flex max-w-xl flex-col gap-3 px-2 text-sm">
          {paragraphs.map((text) => (
            <p key={text}>{highlightMatch(text, open ? [query.trim()] : [])}</p>
          ))}
        </div>
      </>
    )
  },
}

export const Empty: Story = {}

export const Searching: Story = {
  args: {
    defaultQuery: 'fox',
    progress: { total: 0, current: -1, searching: true },
  },
}

export const NoMatches: Story = {
  args: {
    defaultQuery: 'giraffe',
    progress: { total: 0, current: -1, searching: false },
  },
}

export const ManyMatches: Story = {
  args: {
    defaultQuery: 'fox',
    progress: { total: matches.length, current: 2, searching: true },
    matches,
  },
}

export const WithoutLabels: Story = {
  args: {
    label: 'Find in the book',
    defaultQuery: 'fox',
    progress: { total: 1, current: 0, searching: false },
    matches: [{ ...matches[0], label: undefined }],
  },
}
