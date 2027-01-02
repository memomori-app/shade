import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { CsvTable } from '@memomori-app/shade/file/components/organisms/csv-table'

const content = `Print,Year,Museum
The Great Wave,1831,The Met
Fine Wind,1831,British Museum
Rainstorm,1832,Art Institute of Chicago
`

export default function FindPrints() {
  const [signal, setSignal] = useState(0)
  return (
    <div className="flex h-full flex-col gap-2">
      <div>
        <Button size="sm" onClick={() => setSignal(signal + 1)}>
          Find
        </Button>
      </div>
      <CsvTable
        content={content}
        delimiter=","
        find={
          signal > 0
            ? { focusSignal: signal, onClose: () => setSignal(0) }
            : undefined
        }
      />
    </div>
  )
}
