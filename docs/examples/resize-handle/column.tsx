import { useState } from 'react'
import { ResizeHandle } from '@memomori-app/shade/core/components/atoms/resize-handle'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

const WIDTH = 240

export default function Column() {
  const [width, setWidth] = useState(WIDTH)

  return (
    <div
      className="relative h-40 max-w-full border border-line p-4"
      style={{ width }}
    >
      <Text numeric>{Math.round(width)} pixels</Text>
      <ResizeHandle
        label="Resize the column"
        min={160}
        max={400}
        onResize={(next) => setWidth(next ?? WIDTH)}
      />
    </div>
  )
}
