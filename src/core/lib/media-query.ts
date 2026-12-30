export function createMediaQuery(query: string) {
  let list: MediaQueryList | undefined
  const media = () => (list ??= window.matchMedia(query))
  return {
    subscribe(callback: () => void) {
      const watched = media()
      watched.addEventListener('change', callback)
      return () => watched.removeEventListener('change', callback)
    },
    getSnapshot() {
      return media().matches
    },
  }
}
