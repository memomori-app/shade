import type { Meta, StoryObj } from '@storybook/react-vite'
import { FolderPlus } from 'lucide-react'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { Message } from '@memomori-app/shade/core/components/atoms/message'
import { SearchPalette } from '@memomori-app/shade/core/components/molecules/search-palette'
import { FolderPicker } from '@memomori-app/shade/file/components/organisms/folder-picker'

const meta = {
  title: 'Organisms/FolderPicker',
  component: FolderPicker,
  args: {
    label: 'Find a folder',
    listLabel: 'Folders',
    placeholder: 'Move “ferns.md” to…',
    query: '',
    tree: true,
    activeId: 'garden/beds',
    rows: [
      { id: 'garden', label: 'Garden', depth: 0, expanded: true },
      {
        id: 'garden/beds',
        label: 'Beds',
        depth: 1,
        expanded: true,
        disabled: true,
        tag: 'current',
      },
      { id: 'garden/beds/north', label: 'North', depth: 2, expanded: false },
      { id: 'kitchen', label: 'Kitchen', depth: 0, expanded: false },
    ],
    hints: [
      { keys: ['↑', '↓'], label: 'navigate' },
      { keys: ['←', '→'], label: 'fold' },
      { keys: ['↵'], label: 'move' },
      { keys: ['esc'], label: 'close' },
    ],
    onQueryChange: fn(),
    onActiveChange: fn(),
    onPick: fn(),
    onToggle: fn(),
  },
  argTypes: { children: { control: false } },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>()
    return (
      <SearchPalette label="Move" open onClose={() => {}}>
        <FolderPicker
          {...args}
          onQueryChange={(query) => {
            args.onQueryChange(query)
            updateArgs({ query })
          }}
          onActiveChange={(activeId) => {
            args.onActiveChange(activeId)
            updateArgs({ activeId })
          }}
        />
      </SearchPalette>
    )
  },
} satisfies Meta<typeof FolderPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Tree: Story = {}

export const Results: Story = {
  args: {
    tree: false,
    query: 'be',
    activeId: 'garden/beds',
    results: 1,
    rows: [
      { id: 'garden/beds', label: 'Beds', detail: 'Garden' },
      {
        id: 'new',
        label: 'New folder “be”',
        detail: 'in Garden',
        icon: <FolderPlus size={14} />,
      },
    ],
  },
}

export const Picked: Story = {
  args: {
    activeId: 'kitchen',
    rows: [
      { id: 'garden', label: 'Garden', expanded: false },
      { id: 'kitchen', label: 'Kitchen', expanded: false, busy: true },
    ],
  },
}

export const Empty: Story = {
  args: {
    rows: [],
    activeId: null,
    query: 'giraffe',
    children: <Message title="No matches." />,
  },
}
