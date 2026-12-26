import type { Decorator, Meta, StoryObj } from '@storybook/react-vite'
import { Pencil, Trash2 } from 'lucide-react'
import { FileRow } from '@memomori-app/shade/file/components/molecules/file-row'
import { entryKey } from '@memomori-app/shade/file/state/domain/list-entry'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import {
  FileListProvider,
  type FileListContextValue,
} from '@memomori-app/shade/file/state/contexts/file-list-context'
import {
  directoryEntryFixture,
  fileEntry,
} from '@memomori-app/shade/file/test-fixtures/list-entry'

const noteEntry = fileEntry('meeting-notes.md')
const dirEntry = directoryEntryFixture('Projects')

const actions: MenuAction[] = [
  {
    key: 'edit',
    label: 'Rename',
    icon: <Pencil size={16} />,
    onClick: () => {},
  },
  {
    key: 'delete',
    label: 'Delete',
    icon: <Trash2 size={16} />,
    onClick: () => {},
    danger: true,
    separatorBefore: true,
  },
]
function withFileList(
  overrides: Partial<FileListContextValue> = {},
): Decorator {
  return (Story) => (
    <FileListProvider
      value={{
        selected: new Set(),
        selecting: false,
        onOpen: () => {},
        getActions: () => actions,
        onToggleSelect: () => {},
        onStartRename: () => {},
        onSubmitRename: () => {},
        onCancelRename: () => {},
        ...overrides,
      }}
    >
      <Story />
    </FileListProvider>
  )
}

const meta = {
  title: 'Molecules/FileRow',
  component: FileRow,
  decorators: [withFileList()],
  args: { entry: noteEntry },
} satisfies Meta<typeof FileRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Selected: Story = {
  decorators: [
    withFileList({ selecting: true, selected: new Set([entryKey(noteEntry)]) }),
  ],
}

export const Renaming: Story = {
  decorators: [withFileList({ editingKey: entryKey(noteEntry) })],
}

export const Previewing: Story = {
  decorators: [withFileList({ previewId: noteEntry.id })],
}

export const Directory: Story = { args: { entry: dirEntry } }
export const LongName: Story = {
  args: {
    entry: fileEntry(
      'quarterly-planning-notes-for-the-distributed-systems-working-group-including-appendices-and-follow-up-action-items-that-nobody-will-ever-read-but-which-must-still-fit-inside-a-single-table-row.md',
    ),
  },
}

export const DeletedFile: Story = {
  args: {
    entry: fileEntry('archived-notes.md', { deletedAt: 1 }),
  },
}

export const NestedFile: Story = {
  args: { entry: fileEntry('foo/bar/baz/foo.md') },
}

export const NestedFileWithLocation: Story = {
  args: { entry: fileEntry('bar/baz/photography/foo.md') },
  decorators: [withFileList({ showLocation: true })],
}

export const DeletedDirectory: Story = {
  args: {
    entry: {
      ...dirEntry,
      name: 'baz',
      path: 'foo/bar/baz',
      deletedAt: 1,
    },
  },
}
