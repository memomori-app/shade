import { act, render, screen, waitFor } from '@testing-library/react'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { describe, expect, test } from 'vitest'
import { ToastProvider } from '@memomori-app/shade/core/state/contexts/toast-context'
import { RowSheetProvider } from '@memomori-app/shade/file/components/organisms/row-sheet-provider'
import manifest from '../package.json'
import themeCss from '../src/core/lib/theme/styles.css?raw'
import { Page } from './components/page.tsx'
import { Shell } from './components/shell.tsx'
import { readHeadings } from './headings.ts'
import { loadExample, loadProps } from './lib/load.ts'
import { headingsOf, loadPage } from './lib/pages.ts'
import { pages } from './lib/site-map.ts'

const examples = Object.entries(
  import.meta.glob<string>('./examples/**/*.tsx', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
)
const written = Object.keys(import.meta.glob('./pages/**/*.mdx'))

describe('examples', () => {
  test.each(examples)('%s runs', async (path) => {
    const Component = await loadExample(
      path.replace(/^\.\/examples\/|\.tsx$/g, ''),
    )
    const { container } = render(
      <ToastProvider>
        <RowSheetProvider scope="docs">
          <Component />
        </RowSheetProvider>
      </ToastProvider>,
    )
    await act(async () => {})
    expect(container.firstElementChild).not.toBeNull()
  })

  test.each(examples)('%s imports public files only', (_, source) => {
    const hidden = Object.entries(manifest.exports).flatMap(([path, target]) =>
      target === null ? [path.replace('.', manifest.name)] : [],
    )
    const imported = [...source.matchAll(/from '([^']+)'/g)].map(
      ([, path]) => path,
    )
    expect(imported.filter((path) => hidden.includes(path!))).toEqual([])
  })
})

describe('pages', () => {
  test('every written page is in the menu', () => {
    expect(written.toSorted()).toEqual(
      pages.map((page) => `./pages/${page.file}.mdx`).toSorted(),
    )
  })

  test.each(pages)('$path names each heading once', (page) => {
    const ids = headingsOf(page).map(({ id }) => id)
    expect(ids).toEqual([...new Set(ids)])
  })

  test.each(pages)('$path renders', async ({ path, title }) => {
    await loadPage(path)
    const page = pages.find((candidate) => candidate.path === path)!
    const router = createRouter({
      history: createMemoryHistory({ initialEntries: [path] }),
      routeTree: createRootRoute({
        component: () => (
          <Shell>
            <Page path={path} />
          </Shell>
        ),
        notFoundComponent: () => null,
      }),
    })
    const { container } = render(<RouterProvider router={router as never} />)
    await screen.findByRole('heading', { level: 1, name: title })
    await waitFor(() => {
      for (const { id } of headingsOf(page))
        expect(container.querySelector(`#${id}`)).not.toBeNull()
    })
  })
})

test('props come from the types, with the defaults of the component they reach', async () => {
  const { Button } = await loadProps('core/components/atoms/button')
  expect(Button?.element).toBe('button')
  expect(Button?.props.find((prop) => prop.name === 'variant')).toEqual({
    name: 'variant',
    type: "'default' | 'destructive' | 'outline' | 'ghost'",
    required: false,
    initial: "'default'",
    options: ['default', 'destructive', 'outline', 'ghost'],
  })
})

test('headings leave out the comments in code', () => {
  expect(
    readHeadings('## With `code`\n\n```sh\n## not this\n```\n\n### Next'),
  ).toEqual([
    { id: 'with-code', text: 'With code', level: 2 },
    { id: 'next', text: 'Next', level: 3 },
  ])
})

test('the colors page names every color', async () => {
  const path = '/foundations/colors'
  await loadPage(path)
  const router = createRouter({
    routeTree: createRootRoute({ component: () => <Page path={path} /> }),
  })
  const { container } = render(<RouterProvider router={router as never} />)
  await screen.findByRole('heading', { level: 1, name: 'Colors' })
  const named = [...container.querySelectorAll('dt')].map(
    (name) => name.textContent,
  )
  const colors = [...themeCss.matchAll(/^\s+--color-([a-z-]+):/gm)].map(
    ([, name]) => name!,
  )
  expect(colors).not.toHaveLength(0)
  expect(named.toSorted()).toEqual(colors.toSorted())
})
