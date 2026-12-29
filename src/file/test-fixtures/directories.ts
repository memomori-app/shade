import type {
  TreeDirectory,
  UseDirectories,
} from '@memomori-app/shade/file/components/organisms/directory-tree'

function directory(path: string): TreeDirectory {
  return { id: path, name: path.split('/').at(-1)!, path }
}

const children: Record<string, TreeDirectory[]> = {
  '': [directory('Garden'), directory('Kitchen')],
  Garden: [directory('Garden/Beds')],
}

export const useDirectories: UseDirectories = (parent = '', enabled) => ({
  data: enabled ? (children[parent] ?? []) : undefined,
  isLoading: false,
  isError: false,
  refetch: () => {},
})
