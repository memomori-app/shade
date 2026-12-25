import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ConfirmDialog } from '@memomori-app/shade/core/components/molecules/confirm-dialog'

const meta = {
  title: 'Molecules/ConfirmDialog',
  component: ConfirmDialog,
  args: {
    open: true,
    title: 'Restore this version?',
    description: 'The current text stays in the history.',
    confirmLabel: 'Restore',
    onClose: fn(),
    onConfirm: fn(),
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>()
    const close = () => updateArgs({ open: false })
    return (
      <>
        <Button variant="outline" onClick={() => updateArgs({ open: true })}>
          Open dialog
        </Button>
        <ConfirmDialog
          {...args}
          alternative={
            args.alternative && {
              label: args.alternative.label,
              onSelect: () => {
                args.alternative?.onSelect()
                close()
              },
            }
          }
          onClose={() => {
            args.onClose()
            close()
          }}
          onConfirm={() => {
            args.onConfirm()
            close()
          }}
        />
      </>
    )
  },
} satisfies Meta<typeof ConfirmDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Destructive: Story = {
  args: {
    title: 'Delete forever',
    description: 'Permanently delete notes.md? This cannot be undone.',
    confirmLabel: 'Delete forever',
    destructive: true,
  },
}

export const RequireText: Story = {
  args: { ...Destructive.args, requireText: 'delete' },
}

export const WithAlternative: Story = {
  args: {
    title: 'Save changes to notes.md?',
    description: 'Your changes are lost if you close without saving.',
    confirmLabel: 'Save',
    alternative: { label: 'Don’t save', onSelect: fn() },
    initialFocus: 'confirm',
  },
}

export const Pending: Story = { args: { ...Destructive.args, pending: true } }

export const OnAPhone: Story = {
  args: Destructive.args,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}
