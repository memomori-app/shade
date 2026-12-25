import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Folder, FolderOpen } from 'lucide-react'
import {
  TreeEmptyRow,
  TreeFrame,
  TreeLoadingRow,
  TreeRow,
} from '@memomori-app/shade/core/components/molecules/tree-rows'

type FolderNode = { name: string; folders: FolderNode[] | 'loading' }

const folder = (
  name: string,
  folders: FolderNode['folders'] = [],
): FolderNode => ({ name, folders })

const folders = [
  folder('garden', [
    folder('ferns', [folder('north balcony'), folder('greenhouse')]),
    folder('seeds'),
  ]),
  folder('recipes'),
  folder('trips', 'loading'),
  folder(
    'a folder whose name runs past the edge of the tree and has to be cut off',
  ),
]

function Rows({
  folders,
  parent = '',
  depth = 0,
  selected,
  onSelect,
}: {
  folders: FolderNode[]
  parent?: string
  depth?: number
  selected: string
  onSelect: (path: string) => void
}) {
  const [expanded, setExpanded] = useState(['garden'])
  return folders.map(({ name, folders: children }) => {
    const path = parent + name
    const open = expanded.includes(name)
    const Icon = open ? FolderOpen : Folder
    return (
      <div key={name} role="none">
        <TreeRow
          depth={depth}
          icon={<Icon size={16} />}
          selected={path === selected}
          expanded={open}
          onSelect={() => onSelect(path)}
          onToggle={() =>
            setExpanded(
              open
                ? expanded.filter((other) => other !== name)
                : [...expanded, name],
            )
          }
        >
          {name}
        </TreeRow>
        {open && children === 'loading' && <TreeLoadingRow depth={depth + 1} />}
        {open && children.length === 0 && (
          <TreeEmptyRow depth={depth + 1}>empty</TreeEmptyRow>
        )}
        {open && children !== 'loading' && (
          <Rows
            folders={children}
            parent={`${path}/`}
            depth={depth + 1}
            selected={selected}
            onSelect={onSelect}
          />
        )}
      </div>
    )
  })
}

function FolderTree() {
  const [selected, setSelected] = useState('garden')
  return <Rows folders={folders} selected={selected} onSelect={setSelected} />
}

const meta = {
  title: 'Molecules/TreeFrame',
  component: TreeFrame,
  args: { label: 'Folders', children: <FolderTree /> },
  argTypes: { children: { control: false } },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TreeFrame>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Loading: Story = { args: { children: <TreeLoadingRow /> } }
export const Empty: Story = {
  args: { children: <TreeEmptyRow>No folders</TreeEmptyRow> },
}
