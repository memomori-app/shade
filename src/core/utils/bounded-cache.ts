export type BoundedCache<T> = {
  get: (key: string) => T | undefined
  set: (key: string, value: T) => void
  delete: (key: string) => void
  clear: () => void
}

// Least-recently-read entry goes first, so a long session cannot grow without end.
export function boundedCache<T>(max: number): BoundedCache<T> {
  const entries = new Map<string, T>()

  return {
    delete: (key) => {
      entries.delete(key)
    },
    clear: () => entries.clear(),
    get(key) {
      const value = entries.get(key)
      if (value !== undefined) {
        entries.delete(key)
        entries.set(key, value)
      }
      return value
    },
    set(key, value) {
      entries.delete(key)
      if (entries.size >= max) {
        entries.delete(entries.keys().next().value!)
      }
      entries.set(key, value)
    },
  }
}
