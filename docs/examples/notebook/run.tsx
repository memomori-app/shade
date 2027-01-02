import { useEffect, useRef, useState } from 'react'
import { Notebook } from '@memomori-app/shade/code/components/organisms/notebook'
import { NotebookAddCell } from '@memomori-app/shade/code/components/molecules/notebook-add-cell'
import { NotebookCell } from '@memomori-app/shade/code/components/organisms/notebook-cell'
import { NotebookCellEditor } from '@memomori-app/shade/code/components/organisms/notebook-cell-editor'
import { NotebookToolbar } from '@memomori-app/shade/code/components/molecules/notebook-toolbar'
import type {
  NotebookCellKind,
  NotebookCellState,
} from '@memomori-app/shade/code/lib/notebook'

type Cell = {
  id: number
  kind: NotebookCellKind
  source: string
  count?: number
  result?: string
  state?: NotebookCellState
}

const start: Cell[] = [
  { id: 1, kind: 'text', source: 'How much water do the plants need?' },
  { id: 2, kind: 'code', source: '[2, 3, 5].map((liters) => liters * 7)' },
  { id: 3, kind: 'code', source: 'Math.max(2, 3, 5)' },
]

function evaluate(source: string) {
  try {
    return JSON.stringify(new Function(`return (${source})`)())
  } catch (error) {
    return String(error)
  }
}

export default function RunNotebook() {
  const [cells, setCells] = useState(start)
  const [editing, setEditing] = useState<{
    id: number
    at?: { x: number; y: number }
  }>()
  const runs = useRef(0)
  const nextId = useRef(start.length + 1)

  const change = (id: number, next: Partial<Cell>) =>
    setCells((cells) =>
      cells.map((cell) => (cell.id === id ? { ...cell, ...next } : cell)),
    )
  const run = (...ids: number[]) =>
    setCells((cells) =>
      cells.map((cell) =>
        cell.kind === 'code' && ids.includes(cell.id) && !cell.state
          ? { ...cell, state: 'waiting' }
          : cell,
      ),
    )
  const stop = () =>
    setCells((cells) => cells.map((cell) => ({ ...cell, state: undefined })))
  const add = (kind: NotebookCellKind, after = cells.length - 1) => {
    const id = nextId.current++
    setCells((cells) => cells.toSpliced(after + 1, 0, { id, kind, source: '' }))
    setEditing({ id })
  }

  const busy = cells.filter((cell) => cell.state)
  const current = busy.find((cell) => cell.state === 'running') ?? busy[0]
  useEffect(() => {
    if (!current) return
    if (current.state === 'waiting')
      return change(current.id, { state: 'running' })
    const timer = setTimeout(() => {
      runs.current += 1
      change(current.id, {
        state: undefined,
        count: runs.current,
        result: evaluate(current.source),
      })
    }, 600)
    return () => clearTimeout(timer)
  }, [current?.id, current?.state])

  return (
    <Notebook
      toolbar={
        <NotebookToolbar
          running={busy.length > 0}
          status={busy.length > 0 ? `${busy.length} left` : undefined}
          onRunAll={() => run(...cells.map(({ id }) => id))}
          onStop={stop}
        />
      }
    >
      <div className="charon">
        {cells.map((cell, index) => (
          <NotebookCell
            key={cell.id}
            kind={cell.kind}
            count={cell.count}
            state={cell.state}
            results={cell.result && <pre>{cell.result}</pre>}
            onRun={() => run(cell.id)}
            onStop={stop}
            onEdit={(at) => setEditing({ id: cell.id, at })}
            onAdd={(kind) => add(kind, index)}
            onMove={(by) =>
              setCells((cells) =>
                cells
                  .toSpliced(index, 1)
                  .toSpliced(Math.max(index + by, 0), 0, cell),
              )
            }
            onChangeKind={(kind) => change(cell.id, { kind })}
            onDelete={() =>
              setCells((cells) => cells.filter(({ id }) => id !== cell.id))
            }
            editor={
              editing?.id === cell.id && (
                <NotebookCellEditor
                  source={cell.source}
                  fileName={cell.kind === 'code' ? 'cell.js' : 'cell.md'}
                  label={cell.kind === 'code' ? 'Code' : 'Text'}
                  lineWrapping={cell.kind === 'text'}
                  caretAt={editing.at}
                  onChange={(source) => change(cell.id, { source })}
                  onRun={(then) => {
                    run(cell.id)
                    const next = cells[index + 1]
                    if (then === 'next') setEditing(next && { id: next.id })
                  }}
                  onClose={() => setEditing(undefined)}
                />
              )
            }
          >
            {cell.kind === 'code' ? (
              <pre>
                <code>{cell.source || ' '}</code>
              </pre>
            ) : (
              <p>{cell.source || 'Empty text'}</p>
            )}
          </NotebookCell>
        ))}
      </div>
      <NotebookAddCell onAdd={add} />
    </Notebook>
  )
}
