import { useEffect, useState, type ReactNode } from 'react'
import { useLocation } from '@tanstack/react-router'
import { Menu, Monitor, Moon, Search, Sun } from 'lucide-react'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { Kbd } from '@memomori-app/shade/core/components/atoms/kbd'
import { Sheet } from '@memomori-app/shade/core/components/atoms/sheet'
import { SidePanelRow } from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { SidePanelSection } from '@memomori-app/shade/core/components/atoms/side-panel-section'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { copyButtons } from '@memomori-app/charon/copy-buttons'
import {
  notifyToast,
  ToastProvider,
} from '@memomori-app/shade/core/state/contexts/toast-context'
import { useSearchShortcut } from '@memomori-app/shade/core/hooks/use-search-shortcut'
import { sections } from '../lib/site-map.ts'
import { useInBrowser } from '../lib/in-browser.ts'
import { useLink } from '../lib/link.ts'
import { nextThemePreference, setThemePreference } from '../lib/theme.ts'
import { SearchDialog } from './search-dialog.tsx'

const REPOSITORY = 'https://github.com/memomori-app/shade'

const isSearchKey = (event: KeyboardEvent) =>
  (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k'

const switchTheme = () => setThemePreference(nextThemePreference())

export function Shell({ children }: { children: ReactNode }) {
  const path = useLocation({ select: (location) => location.pathname })
  const [searching, setSearching] = useState(false)
  const [navigating, setNavigating] = useState(false)

  useSearchShortcut(isSearchKey, () => setSearching(true))

  useEffect(() => setNavigating(false), [path])

  useEffect(
    () =>
      copyButtons(document, { onError: () => notifyToast('Couldn’t copy.') }),
    [],
  )

  return (
    <ToastProvider>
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
            {children}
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
    </ToastProvider>
  )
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
      <IconButton label="GitHub" href={REPOSITORY} newTab>
        <GitHubMark />
      </IconButton>
      <IconButton
        label="Switch between light, dark and system"
        onClick={switchTheme}
      >
        <Monitor className="in-data-[theme-preference=dark]:hidden in-data-[theme-preference=light]:hidden" />
        <Sun className="hidden in-data-[theme-preference=light]:block" />
        <Moon className="hidden in-data-[theme-preference=dark]:block" />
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
      className="flex h-9 shrink-0 cursor-text items-center gap-2 rounded-lg border border-line pr-1.5 pl-3 text-sm text-faint hover:border-line-hover"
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
  return (
    <SidePanelRow dense {...useLink(path)}>
      {path === '/' ? 'Introduction' : title}
    </SidePanelRow>
  )
}
