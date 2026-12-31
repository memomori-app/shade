import type { Meta, StoryObj } from '@storybook/react-vite'
import { Download, FolderInput, Trash2 } from 'lucide-react'
import { fn } from 'storybook/test'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { PathBar } from '@memomori-app/shade/file/components/organisms/path-bar'

const root = { label: 'Files', href: '#files' }
const work = { label: 'Work', href: '#work' }
const year = { label: '2026', href: '#2026' }

const menu = [
  {
    key: 'download',
    label: 'Download',
    icon: <Download size={16} />,
    onClick: fn(),
  },
  {
    key: 'delete',
    label: 'Delete',
    icon: <Trash2 size={16} />,
    onClick: fn(),
    danger: true,
    separatorBefore: true,
  },
]

const meta = {
  title: 'Organisms/PathBar',
  component: PathBar,
  args: { path: [root, work, year], menu },
} satisfies Meta<typeof PathBar>

export default meta
type Story = StoryObj<typeof meta>

export const Directory: Story = {}

export const Phone: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}

export const File: Story = {
  args: {
    file: { fileName: 'quarterly-review.md' },
    actions: (
      <Button variant="ghost" size="sm">
        History
      </Button>
    ),
  },
}

export const FileOnAPhone: Story = {
  ...File,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}

export const Renaming: Story = {
  args: {
    file: {
      fileName: 'quarterly-review.md',
      editing: true,
      onSubmitRename: fn(),
      onCancelRename: fn(),
    },
  },
}

const sort = {
  options: [
    { label: 'Name', field: 'file_name' },
    { label: 'Updated', field: 'updated_at' },
    { label: 'Size', field: 'size' },
  ],
  field: 'updated_at',
  direction: 'desc' as const,
  onSort: fn(),
}

export const Narrow: Story = {
  args: { narrow: true, sort },
  decorators: [
    (Story) => (
      <div className="flex w-75 border-r border-line p-2">
        <Story />
      </div>
    ),
  ],
}

export const NarrowSelecting: Story = {
  ...Narrow,
  args: {
    ...Narrow.args,
    selection: {
      count: 3,
      onClear: fn(),
      actions: [
        {
          key: 'delete',
          label: 'Delete',
          icon: <Trash2 size={16} />,
          onClick: fn(),
          danger: true,
        },
      ],
    },
  },
}

export const ListOnAPhone: Story = {
  args: { sort, onSearch: fn() },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}

export const FileWithoutItsPath: Story = {
  args: { ...File.args, path: undefined },
}

export const Page: Story = {
  args: {
    path: [{ label: 'Settings', href: '#settings' }, { label: 'Editor' }],
    menu: undefined,
  },
}

export const Selecting: Story = {
  args: {
    selection: {
      count: 3,
      onClear: fn(),
      actions: [
        {
          key: 'move',
          label: 'Move',
          icon: <FolderInput size={16} />,
          onClick: fn(),
        },
      ],
    },
  },
}
