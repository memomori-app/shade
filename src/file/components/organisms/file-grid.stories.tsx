import type { Decorator, Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { FileGrid } from '@memomori-app/shade/file/components/organisms/file-grid'
import { FileListProvider } from '@memomori-app/shade/file/state/contexts/file-list-context'
import { entryKey } from '@memomori-app/shade/file/state/domain/list-entry'
import {
  fileEntry,
  directoryEntryFixture,
} from '@memomori-app/shade/file/test-fixtures/list-entry'

function withList(selected: string[] = [], selecting = false): Decorator {
  return function ListDecorator(Story) {
    return (
      <FileListProvider
        value={{
          selected: new Set(selected),
          selecting,
          onOpen: fn(),
          getActions: () => [],
          onToggleSelect: fn(),
        }}
      >
        <Story />
      </FileListProvider>
    )
  }
}

const entries = [
  directoryEntryFixture('projects'),
  fileEntry('readme.md'),
  fileEntry('notes.md'),
  fileEntry('diagram.png'),
]

const meta = {
  title: 'Organisms/FileGrid',
  component: FileGrid,
  decorators: [
    withList(),
    (Story) => (
      <div className="lg:px-4">
        <Story />
      </div>
    ),
  ],
  args: { entries },
} satisfies Meta<typeof FileGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Selecting: Story = {
  decorators: [withList([entryKey(entries[1]), entryKey(entries[3])], true)],
  globals: { viewport: { value: 'laptop', isRotated: false } },
}
