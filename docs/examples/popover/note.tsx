import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Popover } from '@memomori-app/shade/core/components/atoms/popover'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

export default function Details() {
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
        Details
      </Button>
      {position && (
        <Popover
          label="Details"
          position={position}
          onClose={() => setPosition(null)}
        >
          <div className="p-4">
            <Text>Made on March 27, with 3 links.</Text>
          </div>
        </Popover>
      )}
    </>
  )
}
