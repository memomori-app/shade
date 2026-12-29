import { useMemo, useState, type ReactNode } from 'react'
import { useSelector } from '@tanstack/react-store'
import { FolderPlus } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@memomori-app/shade/core/components/atoms/dialog'
import type {
  DirectoryTreeControls,
  TreeDirectory,
} from '@memomori-app/shade/file/components/organisms/directory-tree'
import {
  createTreeStore,
  type Focus,
  type TreeStore,
} from '@memomori-app/shade/file/state/contexts/tree-store'

export type NewDirectory = { name: string; parentPath: string | null }

type MoveDialogProps = {
  open: boolean
  onClose: () => void
  onSubmit: (directory: string) => void
  pending: boolean
  creating: boolean
  onCreate: (
    directory: NewDirectory,
    onCreated: (created: TreeDirectory) => void,
  ) => void
  renderTree: (tree: DirectoryTreeControls) => ReactNode
  hideRoot?: boolean
  currentDirectory?: TreeDirectory | null
  breadcrumbs?: readonly TreeDirectory[]
  title?: string
  submitLabel?: string
}

export function MoveDialog({ open, ...props }: MoveDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) props.onClose()
      }}
    >
      <DialogContent>
        <MoveDialogBody {...props} />
      </DialogContent>
    </Dialog>
  )
}

function MoveDialogBody({
  onClose,
  onSubmit,
  pending,
  creating,
  onCreate,
  renderTree,
  hideRoot,
  currentDirectory = null,
  breadcrumbs = [],
  title = 'Move to',
  submitLabel = 'Move',
}: Omit<MoveDialogProps, 'open'>) {
  const [store] = useState(() =>
    createTreeStore(buildFocus(currentDirectory, breadcrumbs)),
  )

  const tree = useMemo<DirectoryTreeControls>(
    () => ({
      store,
      hideRoot,
      creating: {
        pending: creating,
        onSubmit: (name) => {
          const { creating, selected } = store.state
          if (!creating) return
          onCreate({ name, parentPath: creating.parentPath }, (created) => {
            if (store.state.selected === selected)
              store.actions.finishCreating({
                id: created.id,
                path: created.path,
              })
            else store.actions.cancelCreating()
          })
        },
      },
    }),
    [store, hideRoot, creating, onCreate],
  )

  return (
    <>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
      </DialogHeader>
      {renderTree(tree)}
      <DialogFooter
        start={
          <NewDirectoryButton
            store={store}
            creatingPending={creating}
            needsParent={hideRoot}
          />
        }
      >
        <Button variant="ghost" size="sm" type="button" onClick={onClose}>
          Cancel
        </Button>
        <MoveButton
          store={store}
          pending={pending}
          onSubmit={onSubmit}
          label={submitLabel}
        />
      </DialogFooter>
    </>
  )
}

function buildFocus(
  currentDirectory: TreeDirectory | null,
  breadcrumbs: readonly TreeDirectory[],
): Focus | null {
  if (!currentDirectory) return null
  return {
    id: currentDirectory.id,
    path: currentDirectory.path,
    ancestorIds: breadcrumbs
      .map((b) => b.id)
      .filter((id) => id !== currentDirectory.id),
  }
}

function NewDirectoryButton({
  store,
  creatingPending,
  needsParent = false,
}: {
  store: TreeStore
  creatingPending: boolean
  needsParent?: boolean
}) {
  const isCreating = useSelector(store, (s) => s.creating !== null)
  const nowhere = useSelector(store, (s) => s.selected === null)
  return (
    <Button
      variant="ghost"
      size="sm"
      type="button"
      onClick={store.actions.startCreating}
      disabled={isCreating || creatingPending || (needsParent && nowhere)}
    >
      <FolderPlus size={14} />
      New directory
    </Button>
  )
}

function MoveButton({
  store,
  pending,
  onSubmit,
  label,
}: {
  store: TreeStore
  pending: boolean
  onSubmit: (directory: string) => void
  label: string
}) {
  const selected = useSelector(store, (s) => s.selected)
  return (
    <Button
      size="sm"
      type="button"
      pending={pending}
      disabled={selected === null}
      onClick={() => selected && onSubmit(selected.path)}
    >
      {label}
    </Button>
  )
}
