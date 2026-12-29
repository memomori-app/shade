import type { Meta, StoryObj } from '@storybook/react-vite'
import { RecentsPill } from '@memomori-app/shade/file/components/molecules/recents-pill'

const meta = {
  title: 'Molecules/RecentsPill',
  component: RecentsPill,
  args: { pressed: false, onChange: () => {} },
} satisfies Meta<typeof RecentsPill>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const Pressed: Story = { args: { pressed: true } }
