import { EmojiPicker as BaseEmojiPicker } from 'frimousse'
import { Popover } from '@memomori-app/shade/core/components/atoms/popover'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'

export function EmojiPicker({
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
        <BaseEmojiPicker.Root
          emojibaseUrl={`${import.meta.env.BASE_URL}emojibase`}
          onEmojiSelect={(emoji) => {
            onSelect(emoji.emoji)
            onClose()
          }}
        >
          <BaseEmojiPicker.Search
            ref={(el) => el?.focus({ preventScroll: true })}
          />
          <BaseEmojiPicker.Viewport>
            <BaseEmojiPicker.Loading>
              <Spinner size={16} />
            </BaseEmojiPicker.Loading>
            <BaseEmojiPicker.Empty>No emoji found.</BaseEmojiPicker.Empty>
            <BaseEmojiPicker.List />
          </BaseEmojiPicker.Viewport>
        </BaseEmojiPicker.Root>
      </div>
    </Popover>
  )
}
