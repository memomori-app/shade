import type { Meta, StoryObj } from '@storybook/react-vite'
import { Download, FolderInput, Trash2 } from 'lucide-react'
import { fn } from 'storybook/test'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { PathBar } from '@memomori-app/shade/file/components/organisms/path-bar'

const root = { label: 'Files', href: '#files' }
const work = { label: 'Work', href: '#work' }
const year = { label: '2026', href: '#2026' }

const actions = [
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
  args: { trail: { path: [root, work, year], actions } },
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

export const Page: Story = {
  args: {
    trail: undefined,
    title: 'Editor',
    parents: [{ label: 'Settings', href: '#settings' }],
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
