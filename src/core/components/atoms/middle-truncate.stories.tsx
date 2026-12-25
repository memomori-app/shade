import type { Meta, StoryObj } from '@storybook/react-vite'
import { MiddleTruncate } from '@memomori-app/shade/core/components/atoms/middle-truncate'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

const names = [
  'garden',
  'meeting-notes',
  'client-projects-2026-acme-west',
  'quarterly-planning-and-reviews-final-revision',
  'family-photos-2026-a-👨‍👩‍👧-noél',
]

function InAColumn({ text, width }: { text: string; width: number }) {
  return (
    <div className="flex border-r border-dashed border-line" style={{ width }}>
      <MiddleTruncate text={text} />
    </div>
  )
}

const meta = {
  title: 'Atoms/MiddleTruncate',
  component: InAColumn,
  args: { text: names[2], width: 160 },
  argTypes: { width: { control: { type: 'range', min: 80, max: 480 } } },
} satisfies Meta<typeof InAColumn>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Names: Story = {
  argTypes: { text: { control: false } },
  render: ({ width }) => (
    <Stack gap={2}>
      {names.map((name) => (
        <InAColumn key={name} text={name} width={width} />
      ))}
    </Stack>
  ),
}
