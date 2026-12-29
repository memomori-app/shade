import { clsx } from 'clsx'
import { FileIcon } from '@memomori-app/shade/file/components/atoms/file-icon'
import { FileName } from '@memomori-app/shade/file/components/atoms/file-name'
import { getExtension } from '@memomori-app/shade/core/utils/path'
import { RenameInput } from '@memomori-app/shade/file/components/molecules/rename-input'
import { routerLinkClick } from '@memomori-app/shade/core/utils/router-link'

const TITLE_CLASS =
  'group flex items-center gap-2 min-w-0 text-base font-semibold text-foreground no-underline px-1.5 py-0.5 rounded'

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
  if (editing && onSubmitRename && onCancelRename) {
    const name = fileName || 'Untitled'
    return (
      <span className="flex items-center gap-2 min-w-0 text-base font-semibold text-foreground px-1.5 py-0.5">
        <span className="inline-flex items-center gap-1.5 min-w-0 flex-1">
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
      </span>
    )
  }

  return (
    <span className="flex items-center gap-2 min-w-0">
      {href ? (
        <a
          href={href}
          title="Open file"
          onClick={routerLinkClick(onOpen)}
          className={clsx(
            TITLE_CLASS,
            'cursor-pointer hover:bg-surface-active/60',
          )}
        >
          <FileName fileName={fileName || 'Untitled'} />
        </a>
      ) : (
        <span aria-current="page" className={TITLE_CLASS}>
          <FileName fileName={fileName || 'Untitled'} />
        </span>
      )}
    </span>
  )
}
