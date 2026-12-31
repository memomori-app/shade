import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { loadPage } from './pages.ts'

export const pageAt = (url: { pathname: string }) =>
  url.pathname.replace(/(.)\/$/, '$1')

type View = { path: string; hash?: string; top?: number }

const RouterContext = createContext({
  path: '/',
  navigate: (_href: string) => {},
})

export const useRouter = () => useContext(RouterContext)

export function Router({
  path: initialPath,
  children,
}: {
  path: string
  children: ReactNode
}) {
  const [view, setView] = useState<View>({ path: initialPath })

  useEffect(() => {
    history.scrollRestoration = 'manual'
    const show = async (event: PopStateEvent) => {
      const path = pageAt(location)
      await loadPage(path)
      startTransition(() =>
        setView({ path, hash: location.hash, top: event.state?.top }),
      )
    }
    const letReloadRestore = () => {
      history.scrollRestoration = 'auto'
    }
    window.addEventListener('popstate', show)
    window.addEventListener('pagehide', letReloadRestore)
    return () => {
      window.removeEventListener('popstate', show)
      window.removeEventListener('pagehide', letReloadRestore)
    }
  }, [])

  useEffect(() => {
    const { hash, top } = view
    if (hash === undefined) return
    const target = document.getElementById(hash.slice(1))
    if (target && top === undefined) target.scrollIntoView()
    else window.scrollTo({ top: top ?? 0, behavior: 'instant' })
  }, [view])

  async function navigate(href: string) {
    const { pathname, hash } = new URL(href, location.href)
    const path = pageAt({ pathname })
    await loadPage(path)
    history.replaceState({ top: window.scrollY }, '')
    history.pushState(null, '', href)
    startTransition(() => setView({ path, hash }))
  }

  return (
    <RouterContext value={{ path: view.path, navigate }}>
      {children}
    </RouterContext>
  )
}

export function useLink(href: string): ComponentProps<'a'> {
  const { navigate } = useRouter()
  if (!href.startsWith('/')) return { href }
  return {
    href,
    onPointerEnter: () => void loadPage(href.split('#')[0]!),
    onClick: (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button)
        return
      event.preventDefault()
      void navigate(href)
    },
  }
}
