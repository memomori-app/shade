import { EmojiPicker } from 'frimousse'
import { Popover } from '@memomori-app/shade/core/components/atoms/popover'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'

export function EmojiPickerPanel({
  position,
  side,
  onSelect,
  onClose,
}: {
  position: { x: number; y: number }
  side?: 'top' | 'bottom'
  onSelect: (emoji: string) => void
  onClose: () => void
}) {
  return (
    <Popover position={position} side={side} label="Emoji" onClose={onClose}>
      <div className="emoji-picker w-72 h-88 flex flex-col overflow-hidden rounded-md">
        <EmojiPicker.Root
          emojibaseUrl={`${import.meta.env.BASE_URL}emojibase`}
          onEmojiSelect={(emoji) => {
            onSelect(emoji.emoji)
            onClose()
          }}
        >
          <EmojiPicker.Search
            ref={(el) => el?.focus({ preventScroll: true })}
          />
          <EmojiPicker.Viewport>
            <EmojiPicker.Loading>
              <Spinner size={16} />
            </EmojiPicker.Loading>
            <EmojiPicker.Empty>No emoji found.</EmojiPicker.Empty>
            <EmojiPicker.List />
          </EmojiPicker.Viewport>
        </EmojiPicker.Root>
      </div>
    </Popover>
  )
}
