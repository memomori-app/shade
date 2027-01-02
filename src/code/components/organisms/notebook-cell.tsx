import type { MouseEvent, ReactNode } from 'react'
import { clsx } from 'clsx'
import { Play, Square } from 'lucide-react'
import { NotebookCellMenu } from '@memomori-app/shade/code/components/molecules/notebook-cell-menu'
import type {
  NotebookCellActions,
  NotebookCellKind,
  NotebookCellState,
} from '@memomori-app/shade/code/lib/notebook'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'

const CONTROLS = 'a, button, summary, input, select, textarea, video, audio'
const TRIMMED = 'min-w-0 *:first:mt-0! *:last:mb-0!'

export function NotebookCell({
  kind,
  children,
  editor,
  results,
  footer,
  count,
  state = 'idle',
  foldCode = false,
  foldResults = false,
  onRun,
  onStop,
  onEdit,
  ...actions
}: NotebookCellActions & {
  kind: NotebookCellKind
  children: ReactNode
  editor?: ReactNode
  results?: ReactNode
  footer?: ReactNode
  count?: number
  state?: NotebookCellState
  foldCode?: boolean
  foldResults?: boolean
  onRun?: () => void
  onStop?: () => void
  onEdit?: (at: { x: number; y: number }) => void
}) {
  const isCode = kind === 'code'
  const edit = (event: MouseEvent) => {
    if ((event.target as Element).closest(CONTROLS)) return
    if (getSelection()?.isCollapsed === false) return
    onEdit?.({ x: event.clientX, y: event.clientY })
  }

  return (
    <div
      data-notebook-cell={kind}
      className="group/cell relative my-5 first:mt-0 last:mb-0 @2xl:pl-12"
    >
      {isCode && (onRun || count !== undefined) && (
        <div className="mb-1 flex items-center gap-2 text-muted @2xl:absolute @2xl:top-2 @2xl:left-0 @2xl:mb-0 @2xl:w-10 @2xl:flex-col @2xl:gap-0">
          {onRun && <RunButton state={state} onRun={onRun} onStop={onStop} />}
          {count !== undefined && (
            <span className="font-mono text-[0.6875rem] leading-6 select-none">
              [{count}]
            </span>
          )}
        </div>
      )}
      {editor || (
        <Fold folded={isCode && foldCode} label="Code">
          <div
            data-editable={onEdit && ''}
            className={clsx(TRIMMED, onEdit && 'cursor-text')}
            onClick={onEdit && edit}
          >
            {children}
          </div>
        </Fold>
      )}
      {results && (
        <div className="mt-3">
          <Fold folded={foldResults} label="Output">
            <div className={TRIMMED}>{results}</div>
          </Fold>
        </div>
      )}
      {footer && <div className="mt-2">{footer}</div>}
      <div
        data-notebook-menu
        className={clsx(
          'absolute z-1 group-focus-within/cell:visible group-hover/cell:visible',
          isCode
            ? 'top-0 right-0 @2xl:top-1.5 @2xl:right-1.5'
            : 'top-1.5 right-1.5',
          !editor && 'invisible',
        )}
      >
        <NotebookCellMenu kind={kind} {...actions} />
      </div>
    </div>
  )
}

function RunButton({
  state,
  onRun,
  onStop,
}: {
  state: NotebookCellState
  onRun: () => void
  onStop?: () => void
}) {
  const label = state === 'idle' ? 'Run this cell' : 'Stop'
  return (
    <IconButton
      size="sm"
      variant="outline"
      label={label}
      title={label}
      onClick={state === 'idle' ? onRun : onStop}
    >
      {state === 'running' ? (
        <Spinner size={14} />
      ) : state === 'waiting' ? (
        <Square className="fill-current" />
      ) : (
        <Play />
      )}
    </IconButton>
  )
}

function Fold({
  folded,
  label,
  children,
}: {
  folded: boolean
  label: string
  children: ReactNode
}) {
  if (!folded) return children
  return (
    <details>
      <summary className="mb-2 cursor-pointer text-sm text-muted">
        {label}
      </summary>
      {children}
    </details>
  )
}
