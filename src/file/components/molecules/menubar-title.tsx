import { ChevronDown } from 'lucide-react'
import { ActionMenu } from '@memomori-app/shade/core/components/molecules/action-menu'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import { getBaseName } from '@memomori-app/shade/core/utils/path'
import { RenameInput } from '@memomori-app/shade/file/components/molecules/rename-input'

const TITLE = 'min-w-0 truncate font-semibold text-foreground'

export function MenubarTitle({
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

  if (menu.length === 0)
    return (
      <span aria-current="page" className={TITLE}>
        {name}
      </span>
    )

  return (
    <ActionMenu
      actions={menu}
      title={name}
      trigger={
        <button
          type="button"
          aria-haspopup="menu"
          className="-mx-2 flex h-8 min-w-0 cursor-pointer items-center gap-1.5 rounded border-none bg-transparent px-2 hover:bg-surface-hover data-[popup-open]:bg-surface-hover"
        />
      }
      triggerContent={
        <>
          <span aria-current="page" className={TITLE}>
            {name}
          </span>
          <span className="sr-only">{`, ${menuLabel}`}</span>
          <ChevronDown size={14} className="shrink-0 text-muted" />
        </>
      }
    />
  )
}
