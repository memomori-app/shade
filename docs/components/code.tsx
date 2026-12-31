import type { ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'
import { clsx } from 'clsx'
import { COPY_BUTTON_CLASS } from '@memomori-app/charon/syntax'

type CodeProps = { framed?: boolean } & (
  | { html: string; children?: never }
  | { html?: never; children: ReactNode }
)

const CODE_CLASS =
  'block max-h-[600px] overflow-auto rounded-[inherit]! px-[1.1428571em]! py-[0.8571429em]!'

export function CodeBlock({ framed = false, html, children }: CodeProps) {
  return (
    <div className="charon">
      <pre
        className={clsx(
          'tm-code my-0! overflow-visible! p-0!',
          framed && 'rounded-none!',
        )}
      >
        {html === undefined ? (
          <code tabIndex={0} className={CODE_CLASS}>
            {children}
          </code>
        ) : (
          <code
            tabIndex={0}
            className={CODE_CLASS}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}
        <button
          type="button"
          aria-label="Copy code"
          className={COPY_BUTTON_CLASS}
        >
          <Copy size={14} className="copy-icon" />
          <Check size={14} className="check-icon" />
        </button>
      </pre>
    </div>
  )
}
