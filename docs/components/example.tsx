import {
  lazy,
  Suspense,
  use,
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react'
import { clsx } from 'clsx'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ErrorBoundary } from '@memomori-app/shade/core/components/atoms/error-boundary'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { CopyButton } from '@memomori-app/shade/core/components/molecules/copy-button'
import { useDebouncedValue } from '@memomori-app/shade/core/hooks/use-debounced-value'
import { loadCode, loadExample } from '../lib/load.ts'
import { useInBrowser } from '../lib/in-browser.ts'
import { HighlightedCode } from './code.tsx'

const LiveEditor = lazy(() => import('./live-editor.tsx'))
const SHORT_LINES = 18

type ExampleProps = {
  name: string
  height?: number
  wide?: boolean
}

export function Example(props: ExampleProps) {
  return (
    <div className="flex flex-col rounded-lg border border-line">
      <Suspense>
        <LoadedExample key={props.name} {...props} />
      </Suspense>
    </div>
  )
}

function LoadedExample({ name, height, wide = false }: ExampleProps) {
  const code = use(loadCode(name))
  const [edited, setEdited] = useState<string>()
  const [run, setRun] = useState(0)
  const source = edited ?? code.source
  const inBrowser = useInBrowser(() => true, false)
  const ready = inBrowser || height === undefined

  return (
    <>
      <div
        className={clsx(
          'relative isolate flex min-h-40 flex-col',
          !wide && 'items-center justify-center p-6 sm:p-10',
        )}
        style={{ height }}
      >
        <Suspense>
          {!ready ? null : edited === undefined ? (
            <Original key={run} name={name} />
          ) : (
            <Edited source={edited} />
          )}
        </Suspense>
      </div>
      <Code
        key={run}
        html={code.html}
        source={source}
        original={code.source}
        edited={edited !== undefined && edited !== code.source}
        onEdit={setEdited}
        onReset={() => {
          setEdited(undefined)
          setRun(run + 1)
        }}
      />
    </>
  )
}

function Original({ name }: { name: string }) {
  const Component = use(loadExample(name))
  return <Component />
}

function Problem({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="p-4 text-center">
      <Text variant="error">{children}</Text>
    </div>
  )
}

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

function Edited({ source }: { source: string }) {
  const settled = useDebouncedValue(source, 300)
  const [shown, setShown] = useState<{ Component: ComponentType }>()
  const [problem, setProblem] = useState<string>()

  useEffect(() => {
    let stale = false
    import('../lib/live-code.ts')
      .then(({ runCode }) => runCode(settled))
      .then(
        (Component) => {
          if (stale) return
          setShown({ Component })
          setProblem(undefined)
        },
        (error: unknown) => {
          if (!stale) setProblem(messageOf(error))
        },
      )
    return () => {
      stale = true
    }
  }, [settled])

  return (
    <>
      {shown && <Rendered Component={shown.Component} />}
      {problem && (
        <div className="absolute inset-x-0 bottom-0 z-1 bg-surface">
          <Problem>{problem}</Problem>
        </div>
      )}
    </>
  )
}

function Rendered({ Component }: { Component: ComponentType }) {
  const [version, setVersion] = useState({ Component, id: 0 })
  if (version.Component !== Component)
    setVersion({ Component, id: version.id + 1 })
  return (
    <ErrorBoundary
      key={version.id}
      fallback={(_, error) => <Problem>{messageOf(error)}</Problem>}
    >
      <Component />
    </ErrorBoundary>
  )
}

function Code({
  html,
  source,
  original,
  edited,
  onEdit,
  onReset,
}: {
  html: string
  source: string
  original: string
  edited: boolean
  onEdit: (source: string) => void
  onReset: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [open, setOpen] = useState(
    () => original.split('\n').length <= SHORT_LINES,
  )

  return (
    <div className="relative border-t border-line">
      <div
        className={clsx('overflow-hidden rounded-b-lg', !open && 'max-h-64')}
        inert={!open}
      >
        {editing ? (
          <Suspense fallback={<HighlightedCode html={html} />}>
            <LiveEditor source={original} onChange={onEdit} />
          </Suspense>
        ) : (
          <HighlightedCode html={html} />
        )}
      </div>
      <div className="absolute top-2 right-2 z-1 flex items-center gap-1 rounded bg-surface">
        {editing ? (
          <Button
            variant="ghost"
            size="sm"
            tone="muted"
            onClick={() => {
              setEditing(false)
              onReset()
            }}
          >
            {edited ? 'Undo changes' : 'Stop editing'}
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            tone="muted"
            onClick={() => {
              setOpen(true)
              setEditing(true)
            }}
          >
            Edit
          </Button>
        )}
        <CopyButton text={source} label="Copy code" size="sm" tone="muted" />
      </div>
      {!open && (
        <div className="absolute inset-x-0 bottom-0 flex h-24 items-end justify-center rounded-b-lg bg-linear-to-t from-surface from-30% to-transparent pb-3">
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            Show all code
          </Button>
        </div>
      )}
    </div>
  )
}
