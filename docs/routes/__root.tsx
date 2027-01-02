import { useEffect, type ReactNode } from 'react'
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from '@tanstack/react-router'
import { darkTheme, lightTheme } from '@memomori-app/shade/core/lib/theme'
import { Shell } from '../components/shell.tsx'
import { startTheme, THEME_KEY } from '../lib/theme.ts'
import styles from '../style.css?url'

const applySavedTheme = `try {
  const theme = localStorage.getItem('${THEME_KEY}')
  if (theme === 'light' || theme === 'dark') {
    document.documentElement.style.colorScheme = theme
    document.documentElement.dataset.themePreference = theme
  }
} catch {}`

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      {
        name: 'theme-color',
        content: lightTheme.browserColor,
        media: '(prefers-color-scheme: light)',
      },
      {
        name: 'theme-color',
        content: darkTheme.browserColor,
        media: '(prefers-color-scheme: dark)',
      },
    ],
    links: [
      { rel: 'stylesheet', href: styles },
      { rel: 'icon', href: '/icon.svg', type: 'image/svg+xml' },
    ],
    scripts: [{ children: applySavedTheme }],
  }),
  shellComponent: Document,
  component: Site,
})

function Document({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function Site() {
  useEffect(() => startTheme(), [])
  return (
    <Shell>
      <Outlet />
    </Shell>
  )
}
