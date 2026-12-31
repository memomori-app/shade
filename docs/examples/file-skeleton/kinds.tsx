import { useState } from 'react'
import { SegmentedControl } from '@memomori-app/shade/core/components/atoms/segmented-control'
import { FileSkeleton } from '@memomori-app/shade/file/components/molecules/file-skeleton'

type Kind = 'markdown' | 'code' | 'table' | 'pdf'

const options: { value: Kind; label: string }[] = [
  { value: 'markdown', label: 'Note' },
  { value: 'code', label: 'Code' },
  { value: 'table', label: 'Table' },
  { value: 'pdf', label: 'PDF' },
]

export default function Kinds() {
  const [kind, setKind] = useState<Kind>('markdown')

  return (
    <div className="flex h-full flex-col">
      <div className="flex justify-center p-3">
        <SegmentedControl
          value={kind}
          options={options}
          onValueChange={setKind}
        />
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <FileSkeleton kind={kind} />
      </div>
    </div>
  )
}
