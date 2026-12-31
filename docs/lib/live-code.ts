import type { ComponentType } from 'react'
import { transform } from 'sucrase'

type Module = Record<string, unknown>

const shade = import.meta.glob<Module>([
  '../../src/{core,file,markdown}/**/*.{ts,tsx}',
  '!../../src/**/*.{test,stories}.{ts,tsx}',
  '!../../src/**/test-fixtures/**',
  '!../../src/**/vite.ts',
  '!../../src/**/*.worker.ts',
])

const packages: Record<string, () => Promise<Module>> = {
  react: () => import('react'),
  'react-dom': () => import('react-dom'),
  'react/jsx-runtime': () => import('react/jsx-runtime'),
  'lucide-react': () => import('lucide-react'),
  '@codemirror/view': () => import('@codemirror/view'),
  '@codemirror/state': () => import('@codemirror/state'),
  '@memomori-app/charon/parser': () => import('@memomori-app/charon/parser'),
  '@memomori-app/charon/toc': () => import('@memomori-app/charon/toc'),
}

const PREFIX = '@memomori-app/shade/'

function findModule(name: string) {
  if (!name.startsWith(PREFIX)) return packages[name]
  const path = `../../src/${name.slice(PREFIX.length)}`
  return shade[`${path}.tsx`] ?? shade[`${path}.ts`]
}

export async function runCode(source: string): Promise<ComponentType> {
  const { code } = transform(source, {
    transforms: ['typescript', 'jsx', 'imports'],
    jsxRuntime: 'automatic',
    production: true,
  })
  const names = [...code.matchAll(/\brequire\(['"]([^'"]+)['"]\)/g)].map(
    ([, name]) => name!,
  )
  const modules = new Map(
    await Promise.all(
      names.map(async (name) => {
        const load = findModule(name)
        if (!load) throw new Error(`Cannot find ${name}`)
        return [name, { __esModule: true, ...(await load()) }] as const
      }),
    ),
  )
  const exports: Module = {}
  new Function('require', 'exports', code)(
    (name: string) => modules.get(name),
    exports,
  )
  if (typeof exports.default !== 'function')
    throw new Error('Export a component as default')
  return exports.default as ComponentType
}
