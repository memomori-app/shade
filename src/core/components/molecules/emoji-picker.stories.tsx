import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { EmojiPicker } from '@memomori-app/shade/core/components/molecules/emoji-picker'
import { PopoverStage } from '@memomori-app/shade/core/test-fixtures/popover-stage'

const meta = {
  title: 'Molecules/EmojiPicker',
  component: EmojiPicker,
  args: { position: { x: 16, y: 56 }, onSelect: fn(), onClose: fn() },
  render: function Render(args) {
    const [picked, setPicked] = useState('')
    return (
      <PopoverStage label={`Insert emoji ${picked}`}>
        {(close) => (
          <EmojiPicker
            {...args}
            onSelect={(emoji) => {
              args.onSelect(emoji)
              setPicked(emoji)
            }}
            onClose={() => {
              args.onClose()
              close()
            }}
          />
        )}
      </PopoverStage>
    )
  },
} satisfies Meta<typeof EmojiPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
