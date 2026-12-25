import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { ShortcutRecorder } from '@memomori-app/shade/core/components/molecules/shortcut-recorder'

const meta = {
  title: 'Molecules/ShortcutRecorder',
  component: ShortcutRecorder,
  args: {
    label: 'Search',
    keys: ['Mod-p'],
    recording: false,
    onRecordingChange: fn(),
    onRecord: fn(),
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>()
    return (
      <ShortcutRecorder
        {...args}
        onRecordingChange={(recording) => {
          args.onRecordingChange(recording)
          updateArgs({ recording })
        }}
        onRecord={(combo) => {
          args.onRecord(combo)
          updateArgs({ keys: [combo] })
        }}
      />
    )
  },
} satisfies Meta<typeof ShortcutRecorder>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Recording: Story = { args: { recording: true } }

export const Unbound: Story = { args: { keys: [] } }
