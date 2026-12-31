import { Suspense, use } from 'react'
import { clsx } from 'clsx'
import { loadCode, loadExample } from '../lib/load.ts'
import { useInBrowser } from '../lib/in-browser.ts'
import { CodeBlock } from './code.tsx'

type ExampleProps = {
  name: string
  height?: number
  wide?: boolean
}

export function Example(props: ExampleProps) {
  return (
    <div className="flex flex-col overflow-clip rounded-lg border border-line">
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
      <CodeBlock framed html={code} />
    </>
  )
}

function Running({ name }: { name: string }) {
  const Component = use(loadExample(name))
  return <Component />
}
