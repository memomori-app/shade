import { memo, useCallback, type ReactNode } from 'react'
import { useSelector } from '@tanstack/react-store'
import { Folder, FolderOpen } from 'lucide-react'
import { Message } from '@memomori-app/shade/core/components/atoms/message'
import {
  TreeEmptyRow,
  TreeFrame,
  TreeLoadingRow,
  TreeRow,
} from '@memomori-app/shade/core/components/molecules/tree-rows'
import { NewDirectoryInput } from '@memomori-app/shade/file/components/molecules/new-directory-input'
import {
  ROOT_ID,
  type TreeStore,
} from '@memomori-app/shade/file/state/contexts/tree-store'

export type TreeDirectory = { id: string; name: string; path: string }

export type DirectoryTreeControls = {
  store: TreeStore
  creating?: { pending: boolean; onSubmit: (name: string) => void }
  hideRoot?: boolean
}

export type UseDirectories = (
  parent: string | undefined,
  enabled: boolean,
) => {
  data?: readonly TreeDirectory[]
  isLoading: boolean
  isError: boolean
  refetch: () => unknown
}

type TreeSource = {
  tree: DirectoryTreeControls
  useDirectories: UseDirectories
  renderIcon?: (directory: TreeDirectory, expanded: boolean) => ReactNode
}

const LOAD_FAILED = "Couldn't load directories."

export function DirectoryTree({
  emptyLabel = 'No directories',
  ...source
}: TreeSource & { emptyLabel?: string }) {
  const { tree, useDirectories } = source
  const { data, isLoading, isError, refetch } = useDirectories(undefined, true)
  const failed = isError && !data

  return (
    <TreeFrame label="Folders">
      {!tree.hideRoot && <RootNode store={tree.store} />}
      <RootCreatingSlot tree={tree} />
      {isLoading && <TreeLoadingRow />}
      {failed && <Message title={LOAD_FAILED} onRetry={() => refetch()} />}
      {data?.length === 0 && (
        <RootEmptyMessage store={tree.store}>{emptyLabel}</RootEmptyMessage>
      )}
      {data?.map((child) => (
        <TreeNode key={child.id} directory={child} depth={0} {...source} />
      ))}
    </TreeFrame>
  )
}

function RootNode({ store }: { store: TreeStore }) {
  const isSelected = useSelector(store, (s) => s.selected?.id === ROOT_ID)
  return (
    <TreeRow
      depth={0}
      icon={<Folder size={16} />}
      selected={isSelected}
      onSelect={() => store.actions.select({ id: ROOT_ID, path: '' })}
    >
      /
    </TreeRow>
  )
}

function RootCreatingSlot({ tree }: { tree: DirectoryTreeControls }) {
  const { store } = tree
  const show = useSelector(store, (s) => s.creating?.parentId === null)
  return show && tree.creating ? (
    <NewDirectoryInput
      depth={0}
      pending={tree.creating.pending}
      onSubmit={tree.creating.onSubmit}
      onCancel={store.actions.cancelCreating}
    />
  ) : null
}

function RootEmptyMessage({
  store,
  children,
}: {
  store: TreeStore
  children: ReactNode
}) {
  const isCreating = useSelector(store, (s) => s.creating !== null)
  return isCreating ? null : <TreeEmptyRow>{children}</TreeEmptyRow>
}

const TreeNode = memo(function TreeNode({
  directory,
  depth,
  ...source
}: TreeSource & { directory: TreeDirectory; depth: number }) {
  const { tree, useDirectories, renderIcon } = source
  const { store } = tree
  const { id, name, path } = directory
  const isExpanded = useSelector(store, (s) => s.expanded.has(id))
  const isSelected = useSelector(store, (s) => s.selected?.id === id)
  const isCreatingHere = useSelector(store, (s) => s.creating?.parentId === id)
  const isInitialFocus = useSelector(store, (s) => s.initialFocusId === id)
  const { data, isLoading, isError } = useDirectories(path, isExpanded)
  const Icon = isExpanded ? FolderOpen : Folder

  const focusRef = useCallback(
    (el: HTMLDivElement | null) => {
      if (el && isInitialFocus) el.scrollIntoView({ block: 'center' })
    },
    [isInitialFocus],
  )

  return (
    <>
      <TreeRow
        ref={focusRef}
        depth={depth}
        icon={renderIcon?.(directory, isExpanded) ?? <Icon size={16} />}
        selected={isSelected}
        expanded={isExpanded}
        onToggle={() => store.actions.toggleExpand(id)}
        onSelect={() => {
          store.actions.select({ id, path })
          if (!isExpanded) store.actions.toggleExpand(id)
        }}
      >
        {name}
      </TreeRow>
      {isExpanded && (
        <>
          {isCreatingHere && tree.creating && (
            <NewDirectoryInput
              depth={depth + 1}
              pending={tree.creating.pending}
              onSubmit={tree.creating.onSubmit}
              onCancel={store.actions.cancelCreating}
            />
          )}
          {isLoading && <TreeLoadingRow depth={depth + 1} />}
          {isError && !data && (
            <TreeEmptyRow depth={depth + 1}>{LOAD_FAILED}</TreeEmptyRow>
          )}
          {data?.length === 0 && !isCreatingHere && (
            <TreeEmptyRow depth={depth + 1}>empty</TreeEmptyRow>
          )}
          {data?.map((child) => (
            <TreeNode
              key={child.id}
              directory={child}
              depth={depth + 1}
              {...source}
            />
          ))}
        </>
      )}
    </>
  )
})
