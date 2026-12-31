import type { ReactNode } from 'react'
import { clsx } from 'clsx'
import { CopyButton } from '@memomori-app/shade/core/components/molecules/copy-button'

export const CODE_CLASS = 'text-[13px]! leading-[1.6]!'

export function CodeText({ children }: { children: ReactNode }) {
  return (
    <pre tabIndex={0} className={clsx(CODE_CLASS, 'overflow-x-auto px-4 py-4')}>
      <code
        className={`${CODE_CLASS} charon not-prose block w-max font-mono text-foreground [font-variant-ligatures:none]`}
      >
        {children}
      </code>
    </pre>
  )
}

export function HighlightedCode({ html }: { html: string }) {
  return (
    <CodeText>
      <span dangerouslySetInnerHTML={{ __html: html }} />
    </CodeText>
  )
}

export function Fence({ html, source }: { html: string; source: string }) {
  return (
    <div className="relative rounded-lg border border-line bg-surface">
      <HighlightedCode html={html} />
      <div className="absolute top-2 right-2 rounded bg-surface">
        <CopyButton text={source} label="Copy code" size="sm" tone="muted" />
      </div>
    </div>
  )
}
