import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import { getBaseName } from '@memomori-app/shade/core/utils/path'
import { CrumbActionsMenu } from '@memomori-app/shade/file/components/molecules/crumb-actions-menu'
import { RenameInput } from '@memomori-app/shade/file/components/molecules/rename-input'

export function PathBarTitle({
  fileName,
  menu = [],
  menuLabel = 'File actions',
  editing,
  onSubmitRename,
  onCancelRename,
}: {
  fileName: string
  menu?: MenuAction[]
  menuLabel?: string
  editing?: boolean
  onSubmitRename?: (fileName: string) => void
  onCancelRename?: () => void
}) {
  const name = getBaseName(fileName) || 'Untitled'

  if (editing && onSubmitRename && onCancelRename)
    return (
      <span className="flex min-w-0 flex-1 items-center font-semibold text-foreground">
        <RenameInput
          name={name}
          keepExtension
          fill
          onSubmit={onSubmitRename}
          onCancel={onCancelRename}
        />
      </span>
    )

  return (
    <span className="flex min-w-0 items-center gap-1">
      <span
        aria-current="page"
        className="min-w-0 truncate font-semibold text-foreground"
      >
        {name}
      </span>
      <CrumbActionsMenu actions={menu} title={name} label={menuLabel} />
    </span>
  )
}
