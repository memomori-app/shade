import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { EmojiPickerPanel } from '@memomori-app/shade/core/components/molecules/emoji-picker-panel'

export default function PickEmoji() {
  const [emoji, setEmoji] = useState('🌿')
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
        {emoji} Change the icon
      </Button>
      {position && (
        <EmojiPickerPanel
          position={position}
          onSelect={setEmoji}
          onClose={() => setPosition(null)}
        />
      )}
    </>
  )
}
