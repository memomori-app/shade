import type { ComponentType } from 'react'
import type { ComponentProps } from '../props.ts'

type Loaders<T> = Record<string, () => Promise<T>>

export type Code = { source: string; html: string }

export const once = <T>(
  loaders: Loaders<T>,
  path: (name: string) => string,
) => {
  const started = new Map<string, Promise<T>>()
  return (name: string) => {
    let value = started.get(name)
    if (!value) {
      const load = loaders[path(name)]
      if (!load) throw new Error(`There is no ${path(name)}`)
      const loading = load()
      loading.then(
        (loaded) =>
          Object.assign(loading, { status: 'fulfilled', value: loaded }),
        () => started.delete(name),
      )
      value = loading
      started.set(name, value)
    }
    return value
  }
}

export const loadExample = once(
  import.meta.glob<ComponentType>('../examples/**/*.tsx', {
    import: 'default',
  }),
  (name) => `../examples/${name}.tsx`,
)

export const loadCode = once(
  import.meta.glob<Code>('../examples/**/*.tsx', {
    query: '?code',
    import: 'default',
  }),
  (name) => `../examples/${name}.tsx`,
)

export const loadProps = once(
  import.meta.glob<Record<string, ComponentProps>>(
    [
      '../../src/*/components/**/*.tsx',
      '!../../src/**/*.stories.tsx',
      '!../../src/**/*.test.tsx',
    ],
    { query: '?props', import: 'default' },
  ),
  (name) => `../../src/${name}.tsx`,
)
