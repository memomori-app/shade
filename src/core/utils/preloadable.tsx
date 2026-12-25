import { lazy, useState, type ComponentType } from 'react'

export function preloadable<P extends object>(
  load: () => Promise<ComponentType<P>>,
) {
  let loaded: ComponentType<P> | undefined
  let pending: Promise<ComponentType<P>> | undefined
  const preload = () => {
    pending ??= load().then(
      (component) => (loaded = component),
      (error: unknown) => {
        pending = undefined
        Lazy = makeLazy()
        throw error
      },
    )
    return pending
  }
  const makeLazy = () =>
    lazy(() => preload().then((component) => ({ default: component })))
  let Lazy = makeLazy()

  function Preloaded(props: P) {
    const [Ready] = useState<ComponentType<P>>(() => loaded ?? Lazy)
    return <Ready {...props} />
  }

  return { Component: Preloaded, preload }
}
