import type { Meta, StoryObj } from '@storybook/react-vite'
import { Timestamp } from '@memomori-app/shade/core/components/atoms/timestamp'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const meta = {
  title: 'Atoms/Timestamp',
  component: Timestamp,
  args: { at: Date.now() - 5 * MINUTE },
  argTypes: { at: { control: 'date' } },
} satisfies Meta<typeof Timestamp>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Never: Story = { args: { at: null } }
export const Ages: Story = {
  argTypes: { at: { control: false } },
  render: () => (
    <Stack gap={2}>
      {[0, 5 * MINUTE, 3 * HOUR, 2 * DAY, 40 * DAY, 800 * DAY].map((age) => (
        <Timestamp key={age} at={Date.now() - age} />
      ))}
    </Stack>
  ),
}
