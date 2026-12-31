import { Suspense, use, useEffect, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { SidePanelRow } from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { SidePanelSection } from '@memomori-app/shade/core/components/atoms/side-panel-section'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import type { Heading } from '../headings.ts'
import { useLink } from '../lib/link.ts'
import { findPage, headingsOf, pageBody, pages } from '../lib/pages.ts'
import { prose } from './prose.tsx'

export function Page({ path }: { path: string }) {
  const page = findPage(path)!
  return (
    <Suspense>
      <Columns aside={<OnThisPage key={path} headings={headingsOf(page)} />}>
        <div className="mb-3">
          <Stack gap={2}>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              {page.title}
            </h1>
            <p className="text-base leading-7 text-muted">{page.description}</p>
          </Stack>
        </div>
        <Body key={path} path={path} />
        <Neighbours path={path} />
      </Columns>
    </Suspense>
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
