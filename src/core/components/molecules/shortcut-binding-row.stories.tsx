import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { ShortcutBindingRow } from '@memomori-app/shade/core/components/molecules/shortcut-binding-row'

const meta = {
  title: 'Molecules/ShortcutBindingRow',
  component: ShortcutBindingRow,
  args: {
    label: 'Delete',
    keys: ['Delete', 'Backspace'],
    defaults: ['Delete', 'Backspace'],
    recording: false,
    onRecordingChange: fn(),
    onRecord: fn(),
    onReset: fn(),
  },
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>()
    const bind = (keys: readonly string[]) =>
      updateArgs({ keys, message: undefined, onUndo: undefined })
    return (
      <ShortcutBindingRow
        {...args}
        onRecordingChange={(recording) => updateArgs({ recording })}
        onRecord={(combo) => {
          args.onRecord(combo)
          bind([combo])
        }}
        onReset={() => {
          args.onReset()
          bind(args.defaults)
        }}
        onUndo={
          args.onUndo &&
          (() => {
            args.onUndo?.()
            bind(args.defaults)
          })
        }
      />
    )
  },
} satisfies Meta<typeof ShortcutBindingRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Unbound: Story = { args: { keys: [] } }

export const Customized: Story = { args: { keys: ['Mod-Shift-Alt-d'] } }

export const TookAKey: Story = {
  args: {
    label: 'Previous file',
    keys: ['k'],
    defaults: ['ArrowUp'],
    message: 'Took K from Move.',
    onUndo: fn(),
  },
}

export const LongLabel: Story = {
  args: {
    label: 'Clear the selection or close the preview when the list has focus',
    keys: ['Escape'],
    defaults: ['Escape'],
  },
}
