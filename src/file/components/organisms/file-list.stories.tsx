import type { Decorator, Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Download, Pencil, Trash2 } from 'lucide-react'
import { FileList } from '@memomori-app/shade/file/components/organisms/file-list'
import {
  FileListProvider,
  type FileListContextValue,
} from '@memomori-app/shade/file/state/contexts/file-list-context'
import { entryKey } from '@memomori-app/shade/file/state/domain/list-entry'
import {
  fileEntry,
  directoryEntryFixture,
} from '@memomori-app/shade/file/test-fixtures/list-entry'

function withList(overrides: Partial<FileListContextValue> = {}): Decorator {
  return function ListDecorator(Story) {
    return (
      <FileListProvider
        value={{
          selected: new Set(),
          selecting: false,
          onOpen: fn(),
          getActions: () => [],
          onToggleSelect: fn(),
          ...overrides,
        }}
      >
        <Story />
      </FileListProvider>
    )
  }
}

const readme = fileEntry('readme.md')

const entries = [
  directoryEntryFixture('projects'),
  readme,
  fileEntry('notes/journal.md'),
  fileEntry('diagram.png'),
]

const meta = {
  title: 'Organisms/FileList',
  component: FileList,
  decorators: [
    withList(),
    (Story) => (
      <div className="lg:px-4">
        <Story />
      </div>
    ),
  ],
  args: { entries },
  globals: { viewport: { value: 'laptop', isRotated: false } },
} satisfies Meta<typeof FileList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const OnAPhone: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}

export const Selecting: Story = {
  decorators: [
    withList({
      selected: new Set([entryKey(readme), entryKey(entries[3])]),
      selecting: true,
      getActions: () => [
        {
          key: 'edit',
          label: 'Rename',
          icon: <Pencil size={16} />,
          onClick: fn(),
        },
      ],
      selectionActions: [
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
        },
      ],
    }),
  ],
}

export const Previewing: Story = {
  decorators: [withList({ previewId: readme.id })],
}

export const Renaming: Story = {
  decorators: [
    withList({
      editingKey: entryKey(readme),
      onSubmitRename: fn(),
      onCancelRename: fn(),
    }),
  ],
}
