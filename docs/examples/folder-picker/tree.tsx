import { useState } from 'react'
import {
  DirectoryTree,
  type UseDirectories,
} from '@memomori-app/shade/file/components/organisms/directory-tree'
import { createTreeStore } from '@memomori-app/shade/file/state/contexts/tree-store'

const folders: Record<string, string[]> = {
  '': ['Garden', 'Kitchen'],
  Garden: ['Garden/Beds', 'Garden/Shed'],
}

const useDirectories: UseDirectories = (parent = '', enabled) => ({
  data: enabled
    ? (folders[parent] ?? []).map((path) => ({
        id: path,
        path,
        name: path.split('/').at(-1)!,
      }))
    : undefined,
  isLoading: false,
  isError: false,
  refetch: () => {},
})

export default function Folders() {
  const [store] = useState(() => createTreeStore(null))

  return (
    <div className="w-full max-w-sm">
      <DirectoryTree tree={{ store }} useDirectories={useDirectories} />
    </div>
  )
}
