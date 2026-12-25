export function createMediaQuery(query: string) {
  const mql = window.matchMedia(query)
  return {
    subscribe(callback: () => void) {
      mql.addEventListener('change', callback)
      return () => mql.removeEventListener('change', callback)
    },
    getSnapshot() {
      return mql.matches
    },
  }
}
