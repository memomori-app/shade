import { useState } from 'react'
import { FileMatchRow } from '@memomori-app/shade/file/components/molecules/file-match-row'

const results = [
  {
    path: 'garden/watering.md',
    matches: [
      { lineNumber: 3, line: 'Water the ferns' },
      { lineNumber: 18, line: 'Less water once the nights turn cold' },
    ],
  },
  { path: 'garden/water lilies.md', matches: [] },
]

export default function Results() {
  const [active, setActive] = useState(0)

  return (
    <div className="w-full max-w-lg">
      {results.map((result, index) => (
        <FileMatchRow
          key={result.path}
          {...result}
          query="water"
          active={index === active}
          onActivate={() => setActive(index)}
          onOpen={() => {}}
        />
      ))}
    </div>
  )
}
