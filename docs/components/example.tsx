import { Suspense, use, useState } from 'react'
import { clsx } from 'clsx'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { CopyButton } from '@memomori-app/shade/core/components/molecules/copy-button'
import { type Code, loadCode, loadExample } from '../lib/load.ts'
import { useInBrowser } from '../lib/in-browser.ts'
import { HighlightedCode } from './code.tsx'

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
        <Suspense>{ready && <Running name={name} />}</Suspense>
      </div>
      <ExampleCode {...code} />
    </>
  )
}

function Running({ name }: { name: string }) {
  const Component = use(loadExample(name))
  return <Component />
}

function ExampleCode({ html, source }: Code) {
  const [open, setOpen] = useState(
    () => source.split('\n').length <= SHORT_LINES,
  )

  return (
    <div className="relative border-t border-line">
      <div
        className={clsx('overflow-hidden rounded-b-lg', !open && 'max-h-64')}
        inert={!open}
      >
        <HighlightedCode html={html} />
      </div>
      <div className="absolute top-2 right-2 z-1 rounded bg-surface">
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
