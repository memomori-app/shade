import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Menu, Search, SunMoon } from 'lucide-react'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { Kbd } from '@memomori-app/shade/core/components/atoms/kbd'
import { Sheet } from '@memomori-app/shade/core/components/atoms/sheet'
import { SidePanelRow } from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { SidePanelSection } from '@memomori-app/shade/core/components/atoms/side-panel-section'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { useSearchShortcut } from '@memomori-app/shade/core/hooks/use-search-shortcut'
import type { Heading } from '../headings.ts'
import {
  findPage,
  headingsOf,
  pageBody,
  pages,
  sections,
} from '../lib/pages.ts'
import { useInBrowser } from '../lib/in-browser.ts'
import { useLink, useRouter } from '../lib/router.tsx'
import { getTheme, setThemePreference } from '../lib/theme.ts'
import { prose } from './prose.tsx'
import { SearchDialog } from './search-dialog.tsx'

const REPOSITORY = 'https://github.com/memomori-app/shade'

const isSearchKey = (event: KeyboardEvent) =>
  (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k'

const switchTheme = () =>
  setThemePreference(getTheme().id === 'dark' ? 'light' : 'dark')

export function Shell() {
  const { path } = useRouter()
  const [searching, setSearching] = useState(false)
  const [navigating, setNavigating] = useState(false)
  const page = findPage(path)
  const Body = pageBody(path)

  useSearchShortcut(isSearchKey, () => setSearching(true))

  useEffect(() => {
    document.title = titleOf(path)
    setNavigating(false)
  }, [path])

  return (
    <div className="mx-auto flex max-w-[90rem]">
      <aside className="sticky top-0 hidden h-dvh w-68 shrink-0 flex-col gap-6 overflow-y-auto px-3 py-6 lg:flex">
        <div className="flex items-center justify-between pl-3">
          <HomeLink />
          <Tools />
        </div>
        <SearchButton onClick={() => setSearching(true)} />
        <Navigation />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-floating flex h-14 items-center gap-1 bg-surface px-3 lg:hidden">
          <IconButton label="Pages" onClick={() => setNavigating(true)}>
            <Menu />
          </IconButton>
          <div className="flex-1">
            <HomeLink />
          </div>
          <IconButton label="Search" onClick={() => setSearching(true)}>
            <Search />
          </IconButton>
          <Tools />
        </header>
        <main className="flex w-full justify-center gap-12 px-4 pt-6 pb-24 sm:px-8 lg:pt-16">
          <article className="flex w-full max-w-3xl min-w-0 flex-col gap-5 text-sm leading-7 text-secondary [&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-surface-hover [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:text-foreground [&_li]:ml-5 [&_ul]:list-disc">
            {page && Body ? (
              <>
                <div className="mb-3">
                  <Stack gap={2}>
                    <h1 className="text-3xl font-semibold tracking-tight text-foreground">
                      {page.title}
                    </h1>
                    <p className="text-base leading-7 text-muted">
                      {page.description}
                    </p>
                  </Stack>
                </div>
                <Body key={path} components={prose} />
                <Neighbours path={path} />
              </>
            ) : (
              <NotFound />
            )}
          </article>
          <div className="hidden w-56 shrink-0 xl:block">
            {page && <OnThisPage key={path} headings={headingsOf(page)} />}
          </div>
        </main>
      </div>
      <Sheet
        side="left"
        open={navigating}
        onOpenChange={setNavigating}
        title="Pages"
      >
        <Navigation />
      </Sheet>
      <SearchDialog open={searching} onClose={() => setSearching(false)} />
    </div>
  )
}

export function titleOf(path: string) {
  const title = findPage(path)?.title ?? 'Page not found'
  return title === 'Shade' ? 'Shade, React components' : `${title} · Shade`
}

function HomeLink() {
  return (
    <a
      {...useLink('/')}
      className="flex items-center gap-2 text-base font-semibold text-foreground"
    >
      <span
        aria-hidden
        className="size-4 rounded-full border-2 border-foreground bg-linear-to-r from-transparent from-50% to-foreground to-50%"
      />
      Shade
    </a>
  )
}

function Tools() {
  return (
    <Flex align="center">
      <IconButton label="GitHub" href={REPOSITORY}>
        <GitHubMark />
      </IconButton>
      <IconButton label="Switch between light and dark" onClick={switchTheme}>
        <SunMoon />
      </IconButton>
    </Flex>
  )
}

function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
    </svg>
  )
}

function SearchButton({ onClick }: { onClick: () => void }) {
  const searchKeys = useInBrowser(
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K'),
    '⌘K',
  )
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-9 shrink-0 cursor-text items-center gap-2 rounded border border-line px-3 text-sm text-faint hover:border-line-hover"
    >
      <Search size={14} />
      <span className="mr-auto">Search</span>
      <Kbd>{searchKeys}</Kbd>
    </button>
  )
}

function Navigation() {
  return (
    <Stack as="nav" aria-label="Pages" gap={6}>
      {sections.map((section) => (
        <SidePanelSection key={section.title} title={section.title}>
          <Stack gap={0.5}>
            {section.pages.map((page) => (
              <NavigationLink key={page.path} {...page} />
            ))}
          </Stack>
        </SidePanelSection>
      ))}
    </Stack>
  )
}

function NavigationLink({ path, title }: { path: string; title: string }) {
  const current = useRouter().path === path
  return (
    <SidePanelRow
      dense
      {...useLink(path)}
      aria-current={current ? 'page' : undefined}
    >
      {path === '/' ? 'Introduction' : title}
    </SidePanelRow>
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

function PageLink({
  path,
  children,
}: {
  path: string
  children: React.ReactNode
}) {
  return (
    <a
      {...useLink(path)}
      className="flex items-center gap-2 text-sm text-muted hover:text-foreground"
    >
      {children}
    </a>
  )
}

function NotFound() {
  return (
    <Stack gap={2}>
      <h1 className="text-3xl font-semibold text-foreground">Page not found</h1>
      <Text variant="description">Pick another page, or search.</Text>
    </Stack>
  )
}
