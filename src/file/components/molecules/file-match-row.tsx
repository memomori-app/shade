import { memo, type ReactNode } from 'react'
import { ListOptionButton } from '@memomori-app/shade/core/components/atoms/list-option-button'
import type { ListOptionProps } from '@memomori-app/shade/core/hooks/use-list-navigation'
import { FileIcon } from '@memomori-app/shade/file/components/atoms/file-icon'
import { highlightMatch } from '@memomori-app/shade/core/components/atoms/highlight-match'
import {
  getBaseName,
  getExtension,
  parentDirectoryPath,
} from '@memomori-app/shade/core/utils/path'

const MAX_MATCH_LINES = 5

const Highlighted = memo(function Highlighted({
  text,
  query,
}: {
  text: string
  query: string | readonly string[]
}) {
  return highlightMatch(text, query)
})

export type MatchedLine = { lineNumber: number; line: string }

export function FileMatchRow({
  path,
  query,
  matches = [],
  icon,
  tag,
  details,
  active,
  onActivate,
  onOpen,
  option,
}: {
  path: string
  query: string | readonly string[]
  matches?: readonly MatchedLine[]
  icon?: ReactNode
  tag?: ReactNode
  details?: ReactNode
  active: boolean
  onActivate: () => void
  onOpen: () => void
  option?: ListOptionProps
}) {
  return (
    <ListOptionButton
      active={active}
      onActivate={onActivate}
      onPick={onOpen}
      option={option}
    >
      <span className="flex items-center gap-2 w-full min-w-0">
        <span className="flex shrink-0 text-faint">
          {icon ?? <FileIcon extension={getExtension(path)} size={14} />}
        </span>
        <span className="min-w-0 truncate text-sm text-foreground">
          <Highlighted text={getBaseName(path)} query={query} />
        </span>
        <span className="min-w-0 flex-auto truncate text-xs text-faint">
          {parentDirectoryPath(path)}
        </span>
        {tag}
      </span>
      {details}
      {matches.slice(0, MAX_MATCH_LINES).map((match) => (
        <span
          key={match.lineNumber}
          className="flex items-baseline gap-2 pl-5.5 text-xs text-muted"
        >
          <span className="w-6 shrink-0 text-right tabular-nums text-faint select-none">
            {match.lineNumber}
          </span>
          <span className="min-w-0 truncate whitespace-pre">
            <Highlighted text={match.line} query={query} />
          </span>
        </span>
      ))}
    </ListOptionButton>
  )
}
