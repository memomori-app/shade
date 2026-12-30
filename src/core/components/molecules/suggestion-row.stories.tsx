import type { Meta, StoryObj } from '@storybook/react-vite'
import { Brackets, Hash } from 'lucide-react'
import { SuggestionRow } from '@memomori-app/shade/core/components/molecules/suggestion-row'

const meta = {
  title: 'Molecules/SuggestionRow',
  component: SuggestionRow,
  args: {
    icon: <Brackets size={14} />,
    label: 'status',
    detail: '12 notes',
    active: false,
    onActivate: () => {},
    onPick: () => {},
  },
} satisfies Meta<typeof SuggestionRow>

export default meta
type Story = StoryObj<typeof meta>

export const Key: Story = {}

export const Tag: Story = {
  args: { icon: <Hash size={14} />, label: 'reading' },
}

export const Active: Story = { args: { active: true } }

export const LongValue: Story = {
  args: {
    label:
      'A value long enough that it has to be cut short before it reaches the count',
    detail: '1 note',
  },
}
