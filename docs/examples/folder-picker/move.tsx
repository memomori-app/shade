import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { SearchPalette } from '@memomori-app/shade/core/components/molecules/search-palette'
import { FolderPicker } from '@memomori-app/shade/file/components/organisms/folder-picker'

const folders = [
  { id: 'garden', label: 'Garden', depth: 0 },
  { id: 'garden/beds', label: 'Beds', depth: 1 },
  { id: 'kitchen', label: 'Kitchen', depth: 0 },
]

const hints = [
  { keys: ['↑', '↓'], label: 'move' },
  { keys: ['↵'], label: 'pick' },
]

export default function MoveNote() {
  const [open, setOpen] = useState(false)
  const [folder, setFolder] = useState('Garden')
  const [query, setQuery] = useState('')
  const [unfolded, setUnfolded] = useState(true)
  const [active, setActive] = useState('garden')
  const rows = folders
    .filter(({ label, depth }) =>
      query
        ? label.toLowerCase().includes(query.toLowerCase())
        : unfolded || depth === 0,
    )
    .map((row) => (row.id === 'garden' ? { ...row, expanded: unfolded } : row))

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Move from {folder}
      </Button>
      <SearchPalette label="Move" open={open} onClose={() => setOpen(false)}>
        <FolderPicker
          label="Find a folder"
          listLabel="Folders"
          placeholder="Move “ferns.md” to…"
          query={query}
          onQueryChange={setQuery}
          tree={!query}
          rows={rows}
          activeId={active}
          onActiveChange={setActive}
          onToggle={() => setUnfolded(!unfolded)}
          onPick={(row) => {
            setFolder(row.label)
            setOpen(false)
          }}
          hints={hints}
        />
      </SearchPalette>
    </>
  )
}
