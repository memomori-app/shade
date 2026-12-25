import type { Meta, StoryObj } from '@storybook/react-vite'
import { ShortcutKeys } from '@memomori-app/shade/core/components/molecules/shortcut-keys'

const meta = {
  title: 'Molecules/ShortcutKeys',
  component: ShortcutKeys,
  args: { keys: ['Mod-p'] },
} satisfies Meta<typeof ShortcutKeys>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const ThreeKeys: Story = { args: { keys: ['Mod-Shift-l'] } }
export const Alternatives: Story = { args: { keys: ['Delete', 'Backspace'] } }
