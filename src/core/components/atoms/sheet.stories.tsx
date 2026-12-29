import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { FileText, Pencil, Search, Star, Trash2 } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import {
  Sheet,
  SheetActions,
  SheetItem,
  SHEET_ICON_SIZE,
} from '@memomori-app/shade/core/components/atoms/sheet'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import { Divider } from '@memomori-app/shade/core/components/atoms/divider'

const actions: MenuAction[] = [
  {
    key: 'rename',
    label: 'Rename',
    icon: <Pencil size={SHEET_ICON_SIZE} />,
    onClick: fn(),
  },
  {
    key: 'star',
    label: 'Star',
    icon: <Star size={SHEET_ICON_SIZE} />,
    pending: true,
    disabled: true,
    onClick: fn(),
  },
  {
    key: 'delete',
    label: 'Delete',
    icon: <Trash2 size={SHEET_ICON_SIZE} />,
    danger: true,
    separatorBefore: true,
    onClick: fn(),
  },
]

const meta = {
  title: 'Atoms/Sheet',
  component: Sheet,
  args: { side: 'bottom', open: true, onOpenChange: fn(), children: null },
  argTypes: { children: { control: false } },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>()
    function setOpen(open: boolean) {
      args.onOpenChange(open)
      updateArgs({ open })
    }
    return (
      <>
        <Button variant="outline" onClick={() => setOpen(true)}>
          Open sheet
        </Button>
        <Sheet {...args} onOpenChange={setOpen}>
          {args.children ?? (
            <SheetActions
              actions={actions}
              onSelect={(action) => {
                action.onClick()
                setOpen(false)
              }}
            />
          )}
        </Sheet>
      </>
    )
  },
} satisfies Meta<typeof Sheet>

export default meta
type Story = StoryObj<typeof meta>

export const Bottom: Story = {}
export const BottomWithTitle: Story = { args: { title: 'watering.md' } }
export const Left: Story = {
  args: {
    side: 'left',
    title: 'Menu',
    children: (
      <>
        <SheetItem icon={<Search size={SHEET_ICON_SIZE} />} label="Search" />
        <Divider />
        <SheetItem
          icon={<FileText size={SHEET_ICON_SIZE} />}
          label="Files"
          trailing="24"
          aria-current="page"
        />
        <SheetItem
          icon={<Star size={SHEET_ICON_SIZE} />}
          label="Starred"
          trailing="3"
        />
      </>
    ),
  },
}
export const Right: Story = { args: { ...Left.args, side: 'right' } }
