import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { ShortcutsPreferencesPanel } from '@memomori-app/shade/core/components/organisms/shortcuts-preferences-panel'
import {
  sampleShortcuts,
  type SampleShortcut,
} from '@memomori-app/shade/core/test-fixtures/shortcuts'

const Panel = ShortcutsPreferencesPanel<
  SampleShortcut,
  'General' | 'Files' | 'Editor'
>

const meta = {
  title: 'Organisms/ShortcutsPreferencesPanel',
  component: Panel,
  args: { registry: sampleShortcuts, bindings: {}, onChange: fn() },
  argTypes: { registry: { control: false } },
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>()
    return (
      <Panel
        {...args}
        onChange={(bindings) => {
          args.onChange(bindings)
          updateArgs({ bindings })
        }}
      />
    )
  },
} satisfies Meta<typeof Panel>

export default meta
type Story = StoryObj<typeof meta>

export const Defaults: Story = {}

export const Customized: Story = {
  args: {
    bindings: {
      upload: ['j'],
      newNote: [],
      zen: ['Mod-Shift-Alt-z'],
    },
  },
}
