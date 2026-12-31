import { Folder, FolderOpen } from 'lucide-react'
import {
  TreeFrame,
  TreeLoadingRow,
  TreeRow,
} from '@memomori-app/shade/core/components/molecules/tree-rows'

export default function LoadingFolder() {
  return (
    <div className="w-full max-w-sm">
      <TreeFrame label="Folders">
        <TreeRow
          depth={0}
          icon={<FolderOpen size={16} />}
          selected
          expanded
          onSelect={() => {}}
        >
          Garden
        </TreeRow>
        <TreeLoadingRow depth={1} />
        <TreeRow
          depth={0}
          icon={<Folder size={16} />}
          selected={false}
          onSelect={() => {}}
        >
          Recipes
        </TreeRow>
      </TreeFrame>
    </div>
  )
}
