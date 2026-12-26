import { clsx } from 'clsx'

import { FileIcon } from '@memomori-app/shade/file/components/atoms/file-icon'
import { getBaseName, getExtension } from '@memomori-app/shade/core/utils/path'

export function FileName({
  fileName,
  icon,
  iconSize = 16,
  iconClassName,
  textClassName,
}: {
  fileName: string
  icon?: React.ReactNode
  iconSize?: number
  iconClassName?: string
  textClassName?: string
}) {
  const ext = getExtension(fileName)
  const displayName = getBaseName(fileName)

  return (
    <span className="inline-flex items-center gap-1.5 min-w-0 overflow-hidden [&>svg]:shrink-0">
      {icon ? (
        <span className={clsx('shrink-0', iconClassName)}>{icon}</span>
      ) : (
        <span className={clsx('text-faint shrink-0', iconClassName)}>
          <FileIcon extension={ext} size={iconSize} />
        </span>
      )}
      <span
        className={clsx(
          'overflow-hidden text-ellipsis whitespace-nowrap',
          textClassName,
        )}
      >
        {displayName}
      </span>
    </span>
  )
}
