import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ShortcutsDialog } from '@memomori-app/shade/core/components/organisms/shortcuts-dialog'
import {
  sampleShortcuts,
  type SampleShortcut,
} from '@memomori-app/shade/core/test-fixtures/shortcuts'

const SampleDialog = ShortcutsDialog<
  SampleShortcut,
  'General' | 'Files' | 'Editor'
>

const meta = {
  title: 'Organisms/ShortcutsDialog',
  component: SampleDialog,
  args: { registry: sampleShortcuts, open: true, onClose: fn() },
  argTypes: { registry: { control: false }, children: { control: false } },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>()
    return (
      <>
        <Button variant="outline" onClick={() => updateArgs({ open: true })}>
          Show shortcuts
        </Button>
        <SampleDialog
          {...args}
          onClose={() => {
            args.onClose()
            updateArgs({ open: false })
          }}
        />
      </>
    )
  },
} satisfies Meta<typeof SampleDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithFooter: Story = {
  args: {
    children: (
      <a href="#shortcuts" className="text-sm text-muted underline">
        Change shortcuts
      </a>
    ),
  },
}
