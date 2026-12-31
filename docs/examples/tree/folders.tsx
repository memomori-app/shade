import { useState } from 'react'
import { Folder, FolderOpen } from 'lucide-react'
import {
  TreeEmptyRow,
  TreeFrame,
  TreeRow,
} from '@memomori-app/shade/core/components/molecules/tree-rows'

export default function Folders() {
  const [open, setOpen] = useState(true)
  const [selected, setSelected] = useState('ferns')
  const row = (name: string, depth: number) => ({
    depth,
    selected: selected === name,
    onSelect: () => setSelected(name),
  })

  return (
    <div className="w-full max-w-sm">
      <TreeFrame label="Folders">
        <TreeRow
          {...row('garden', 0)}
          icon={open ? <FolderOpen size={16} /> : <Folder size={16} />}
          expanded={open}
          onToggle={() => setOpen(!open)}
        >
          Garden
        </TreeRow>
        {open && (
          <TreeRow {...row('ferns', 1)} icon={<Folder size={16} />}>
            Ferns
          </TreeRow>
        )}
        {open && <TreeEmptyRow depth={1}>No notes</TreeEmptyRow>}
        <TreeRow {...row('recipes', 0)} icon={<Folder size={16} />}>
          Recipes
        </TreeRow>
      </TreeFrame>
    </div>
  )
}
