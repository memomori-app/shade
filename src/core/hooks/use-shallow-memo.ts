import { useLayoutEffect, useRef, useState } from 'react'

// `latest` is published in a layout effect, not during render: a render React
// discards must not leave a newer implementation behind.
export function useShallowMemo<T extends object>(value: T): T {
  const latest = useRef(value)
  useLayoutEffect(() => {
    latest.current = value
  })

  const [wrappers] = useState(
    () => new Map<string, (...args: unknown[]) => unknown>(),
  )

  const next: Record<string, unknown> = {}
  for (const key of Object.keys(value)) {
    const v = (value as Record<string, unknown>)[key]
    if (typeof v !== 'function') {
      next[key] = v
      continue
    }
    let wrapper = wrappers.get(key)
    if (!wrapper) {
      wrapper = (...args: unknown[]) =>
        (latest.current as Record<string, (...args: unknown[]) => unknown>)[
          key
        ](...args)
      wrappers.set(key, wrapper)
    }
    next[key] = wrapper
  }

  const memo = useRef<T | null>(null)
  if (memo.current === null || !shallowEqual(memo.current, next)) {
    memo.current = next as T
  }
  return memo.current
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return (
    v !== null &&
    typeof v === 'object' &&
    !Array.isArray(v) &&
    !(v instanceof Function)
  )
}

function shallowEqual(a: object, b: object): boolean {
  const keysA = Object.keys(a)
  const keysB = Object.keys(b)
  if (keysA.length !== keysB.length) return false
  const ra = a as Record<string, unknown>
  const rb = b as Record<string, unknown>
  for (const key of keysA) {
    const va = ra[key]
    const vb = rb[key]
    if (va === vb) continue
    if (isPlainObject(va) && isPlainObject(vb)) {
      const innerKeysA = Object.keys(va)
      const innerKeysB = Object.keys(vb)
      if (innerKeysA.length !== innerKeysB.length) return false
      for (const innerKey of innerKeysA) {
        if (va[innerKey] !== vb[innerKey]) return false
      }
      continue
    }
    return false
  }
  return true
}
