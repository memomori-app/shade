import { Suspense, use, useEffect, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { SidePanelRow } from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { SidePanelSection } from '@memomori-app/shade/core/components/atoms/side-panel-section'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import type { Heading } from '../headings.ts'
import { useLink } from '../lib/link.ts'
import { headingsOf, pageBody } from '../lib/pages.ts'
import {
  findPage,
  markdownPath,
  pages,
  type Page as SitePage,
} from '../lib/site-map.ts'
import { prose } from './prose.tsx'

export function Page({ path }: { path: string }) {
  const page = findPage(path)!
  return (
    <Suspense>
      <Columns aside={<OnThisPage key={path} headings={headingsOf(page)} />}>
        <div className="mb-3">
          <Stack gap={2}>
            <Flex align="start" justify="between" gap={4}>
              <h1 className="text-3xl font-semibold tracking-tight text-foreground">
                {page.title}
              </h1>
              <ViewAsMarkdown page={page} />
            </Flex>
            <p className="text-base leading-7 text-muted">{page.description}</p>
          </Stack>
        </div>
        <Body key={path} path={path} />
        <Neighbours path={path} />
      </Columns>
    </Suspense>
  )
}

function ViewAsMarkdown({ page }: { page: SitePage }) {
  return (
    <Button
      variant="outline"
      size="sm"
      href={markdownPath(page)}
      newTab
      collapse
      icon={<MarkdownMark />}
    >
      View as Markdown
    </Button>
  )
}

function MarkdownMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M22.27 19.385H1.73A1.73 1.73 0 0 1 0 17.655V6.345a1.73 1.73 0 0 1 1.73-1.73h20.54A1.73 1.73 0 0 1 24 6.345v11.308a1.73 1.73 0 0 1-1.73 1.731zM5.769 15.923v-4.5l2.308 2.885 2.307-2.885v4.5h2.308V8.078h-2.308l-2.307 2.885-2.308-2.885H3.46v7.847zM21.232 12h-2.309V8.077h-2.307V12h-2.308l3.461 4.039z" />
    </svg>
  )
}

function Body({ path }: { path: string }) {
  const Content = use(pageBody(path))
  return <Content components={prose} />
}

function Columns({
  aside,
  children,
}: {
  aside?: ReactNode
  children: ReactNode
}) {
  return (
    <>
      <article className="flex w-full max-w-3xl min-w-0 flex-col gap-5 text-sm leading-7 text-secondary [&_:not(pre)>code]:rounded-md [&_:not(pre)>code]:bg-(--charon-code-inline-background) [&_:not(pre)>code]:px-[0.4em] [&_:not(pre)>code]:py-[0.2em] [&_:not(pre)>code]:text-foreground [&_li]:ml-5 [&_ul]:list-disc">
        {children}
      </article>
      <div className="hidden w-56 shrink-0 xl:block">{aside}</div>
    </>
  )
}

const ACTIVE_ZONE_PX = 120

function OnThisPage({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState(headings[0]?.id)

  useEffect(() => {
    const update = () => {
      const passed = headings.filter(
        ({ id }) =>
          (document.getElementById(id)?.getBoundingClientRect().top ??
            Infinity) < ACTIVE_ZONE_PX,
      )
      const atEnd =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 2
      setActive((atEnd ? headings : passed).at(-1)?.id ?? headings[0]?.id)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [headings])

  if (headings.length < 2) return null
  return (
    <nav
      aria-label="On this page"
      className="sticky top-16 max-h-[calc(100dvh-5rem)] overflow-y-auto"
    >
      <SidePanelSection title="On this page">
        <Stack gap={0.5}>
          {headings.map(({ id, text, level }) => (
            <SidePanelRow
              key={id}
              dense
              href={`#${id}`}
              aria-current={id === active ? 'location' : undefined}
              style={{ paddingLeft: `${(level - 1) * 0.75}rem` }}
            >
              {text}
            </SidePanelRow>
          ))}
        </Stack>
      </SidePanelSection>
    </nav>
  )
}

function Neighbours({ path }: { path: string }) {
  const index = pages.findIndex((page) => page.path === path)
  const previous = pages[index - 1]
  const next = pages[index + 1]
  return (
    <nav aria-label="More pages" className="mt-12 flex justify-between gap-4">
      {previous ? (
        <PageLink path={previous.path}>
          <ArrowLeft size={14} />
          {previous.title}
        </PageLink>
      ) : (
        <span />
      )}
      {next && (
        <PageLink path={next.path}>
          {next.title}
          <ArrowRight size={14} />
        </PageLink>
      )}
    </nav>
  )
}

function PageLink({ path, children }: { path: string; children: ReactNode }) {
  return (
    <a
      {...useLink(path)}
      className="flex items-center gap-2 text-sm text-muted hover:text-foreground"
    >
      {children}
    </a>
  )
}

export function NotFound() {
  return (
    <Columns>
      <Stack gap={2}>
        <h1 className="text-3xl font-semibold text-foreground">
          Page not found
        </h1>
        <Text variant="description">Pick another page, or search.</Text>
      </Stack>
    </Columns>
  )
}
