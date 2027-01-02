import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import { getBaseName } from '@memomori-app/shade/core/utils/path'
import { CrumbActionsMenu } from '@memomori-app/shade/file/components/molecules/crumb-actions-menu'
import { NameTag } from '@memomori-app/shade/file/components/atoms/name-tag'
import { RenameInput } from '@memomori-app/shade/file/components/molecules/rename-input'

const nameClass = 'min-w-0 truncate font-semibold text-foreground'

export function PathBarTitle({
  fileName,
  tag,
  menu = [],
  menuLabel = 'File actions',
  editing,
  heading = false,
  onSubmitRename,
  onCancelRename,
}: {
  fileName: string
  tag?: string
  menu?: MenuAction[]
  menuLabel?: string
  editing?: boolean
  heading?: boolean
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
      {heading ? (
        <h2 className={nameClass}>{name}</h2>
      ) : (
        <span aria-current="page" className={nameClass}>
          {name}
        </span>
      )}
      <NameTag>{tag}</NameTag>
      <CrumbActionsMenu actions={menu} label={menuLabel} />
    </span>
  )
}
