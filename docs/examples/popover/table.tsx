import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { TableSizePicker } from '@memomori-app/shade/core/components/molecules/table-size-picker'

export default function PickTable() {
  const [size, setSize] = useState('')
  const [position, setPosition] = useState<{ x: number; y: number } | null>(
    null,
  )

  return (
    <>
      <Button
        variant="outline"
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect()
          setPosition({ x: box.left, y: box.bottom + 4 })
        }}
      >
        Add a table {size}
      </Button>
      {position && (
        <TableSizePicker
          position={position}
          onSelect={(rows, columns) => setSize(`${rows} × ${columns}`)}
          onClose={() => setPosition(null)}
        />
      )}
    </>
  )
}
