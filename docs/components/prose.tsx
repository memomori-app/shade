import {
  Children,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react'
import { newTabProps } from '@memomori-app/shade/core/utils/new-tab'
import { slug } from '../headings.ts'
import { useLink } from '../lib/link.ts'
import { CodeBlock } from './code.tsx'
import { Example } from './example.tsx'
import { Playground } from './playground.tsx'
import { PropsList } from './props-list.tsx'
import { Tokens } from './tokens.tsx'

function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) =>
      typeof child === 'object' && 'props' in child
        ? textOf((child.props as { children?: ReactNode }).children)
        : String(child),
    )
    .join('')
}

function heading(Tag: 'h2' | 'h3', className: string) {
  return function Heading({ children }: { children?: ReactNode }) {
    const id = slug(textOf(children))
    return (
      <Tag id={id} className={className}>
        <a href={`#${id}`} className="hover:underline underline-offset-4">
          {children}
        </a>
      </Tag>
    )
  }
}

export function ProseLink({ href = '', children }: ComponentProps<'a'>) {
  return (
    <a
      {...useLink(href)}
      {...(href.startsWith('https:') && newTabProps)}
      className="text-foreground underline underline-offset-4"
    >
      {children}
    </a>
  )
}

export const prose = {
  h2: heading('h2', 'mt-8 text-lg font-semibold text-foreground'),
  h3: heading('h3', 'mt-4 text-base font-semibold text-foreground'),
  a: ProseLink,
  pre: ({ children }: { children?: ReactNode }) => (
    <CodeBlock html={(children as ReactElement<{ html: string }>).props.html} />
  ),
  Example,
  Playground,
  Props: PropsList,
  Tokens,
}
