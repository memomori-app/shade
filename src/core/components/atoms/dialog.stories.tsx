import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@memomori-app/shade/core/components/atoms/dialog'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { TextField } from '@memomori-app/shade/core/components/atoms/text-field'

function DialogStory({
  open,
  size,
  onOpenChange,
}: {
  open: boolean
  size: 'sm' | 'md' | 'default' | 'wide' | 'full'
  onOpenChange: (open: boolean) => void
}) {
  const close = () => onOpenChange(false)
  return (
    <>
      <Button variant="outline" onClick={() => onOpenChange(true)}>
        Open dialog
      </Button>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent size={size}>
          {size === 'wide' || size === 'full' ? (
            <>
              <div className={size === 'wide' ? 'p-6' : undefined}>
                <DialogTitle>Watering plan</DialogTitle>
              </div>
              <div
                className={
                  size === 'wide'
                    ? 'min-h-0 overflow-y-auto px-6 pb-6'
                    : 'min-h-0 overflow-y-auto'
                }
              >
                {Array.from({ length: 24 }, (_, week) => (
                  <p key={week} className="border-t border-line py-3 text-sm">
                    Week {week + 1}: water the fern, turn the basil.
                  </p>
                ))}
              </div>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Rename note</DialogTitle>
              </DialogHeader>
              <DialogDescription>
                Links to this note change with it.
              </DialogDescription>
              <TextField
                aria-label="Name"
                defaultValue="watering"
                suffix=".md"
              />
              <DialogFooter>
                <Button variant="ghost" size="sm" onClick={close}>
                  Cancel
                </Button>
                <Button size="sm" onClick={close}>
                  Rename
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

const meta = {
  title: 'Atoms/Dialog',
  component: DialogStory,
  args: { open: true, size: 'default', onOpenChange: fn() },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'default', 'wide', 'full'],
    },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>()
    return (
      <DialogStory
        {...args}
        onOpenChange={(open) => {
          args.onOpenChange(open)
          updateArgs({ open })
        }}
      />
    )
  },
} satisfies Meta<typeof DialogStory>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Small: Story = { args: { size: 'sm' } }
export const Wide: Story = { args: { size: 'wide' } }
export const Full: Story = { args: { size: 'full' } }
export const OnAPhone: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}
