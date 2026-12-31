import { useState } from 'react'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { highlightMatch } from '@memomori-app/shade/core/components/atoms/highlight-match'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { FindBar } from '@memomori-app/shade/core/components/organisms/find-bar'

const lines = [
  'Water the fern every other day.',
  'The fern sits in the shade.',
  'Mix the soil for the basil with sand.',
]

export default function FindInText() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [current, setCurrent] = useState(0)
  const wanted = query.toLowerCase()
  const found = lines.flatMap((line, index) => {
    const at = wanted ? line.toLowerCase().indexOf(wanted) : -1
    if (at === -1) return []
    const end = at + wanted.length
    return [
      {
        key: line,
        label: `Line ${index + 1}`,
        snippet: {
          pre: line.slice(0, at),
          match: line.slice(at, end),
          post: line.slice(end),
        },
      },
    ]
  })
  const search = (next: string) => {
    setQuery(next)
    setCurrent(0)
  }

  if (!open)
    return (
      <div className="p-4">
        <Stack gap={2}>
          {lines.map((line) => (
            <Text key={line} variant="description">
              {line}
            </Text>
          ))}
          <div>
            <Button variant="outline" onClick={() => setOpen(true)}>
              Find
            </Button>
          </div>
        </Stack>
      </div>
    )

  return (
    <div className="p-4">
      <FindBar
        label="Find in the note"
        progress={
          query ? { total: found.length, current, searching: false } : null
        }
        matches={found}
        onType={search}
        onSubmit={search}
        onStep={(step) =>
          setCurrent((current + step + found.length) % (found.length || 1))
        }
        onPick={setCurrent}
        onClose={() => {
          search('')
          setOpen(false)
        }}
      />
      <div className="mt-40">
        <Stack gap={2}>
          {lines.map((line) => (
            <Text key={line} variant="description">
              {highlightMatch(line, query)}
            </Text>
          ))}
        </Stack>
      </div>
    </div>
  )
}
