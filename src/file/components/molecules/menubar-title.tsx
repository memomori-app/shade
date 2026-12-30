import { clsx } from 'clsx'
import { FileIcon } from '@memomori-app/shade/file/components/atoms/file-icon'
import { FileName } from '@memomori-app/shade/file/components/atoms/file-name'
import { getExtension } from '@memomori-app/shade/core/utils/path'
import { RenameInput } from '@memomori-app/shade/file/components/molecules/rename-input'
import { routerLinkClick } from '@memomori-app/shade/core/utils/router-link'

const TITLE_CLASS =
  'flex items-center min-w-0 text-base font-semibold text-foreground px-1.5 py-0.5'

export function MenubarTitle({
  fileName,
  href,
  onOpen,
  editing,
  onSubmitRename,
  onCancelRename,
}: {
  fileName: string
  href?: string
  onOpen?: () => void
  editing?: boolean
  onSubmitRename?: (fileName: string) => void
  onCancelRename?: () => void
}) {
  const name = fileName || 'Untitled'

  if (editing && onSubmitRename && onCancelRename)
    return (
      <span className={clsx(TITLE_CLASS, 'gap-1.5')}>
        <span className="shrink-0 text-faint">
          <FileIcon extension={getExtension(name)} size={16} />
        </span>
        <RenameInput
          name={name}
          keepExtension
          fill
          onSubmit={onSubmitRename}
          onCancel={onCancelRename}
        />
      </span>
    )

  if (href)
    return (
      <a
        href={href}
        title="Open file"
        onClick={routerLinkClick(onOpen)}
        className={clsx(
          TITLE_CLASS,
          'group gap-2 rounded no-underline cursor-pointer hover:bg-surface-active/60',
        )}
      >
        <FileName fileName={name} />
      </a>
    )
  return (
    <span aria-current="page" className={clsx(TITLE_CLASS, 'group gap-2')}>
      <FileName fileName={name} />
    </span>
  )
}
