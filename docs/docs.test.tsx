import { Suspense } from 'react'
import { act, render, screen, waitFor } from '@testing-library/react'
import { userEvent } from 'vitest/browser'
import { describe, expect, test } from 'vitest'
import { ToastProvider } from '@memomori-app/shade/core/state/contexts/toast-context'
import manifest from '../package.json'
import { App } from './app.tsx'
import { Example } from './components/example.tsx'
import { readHeadings } from './headings.ts'
import { runCode } from './lib/live-code.ts'
import { type Code, loadProps } from './lib/load.ts'
import { headingsOf, loadPage, pages } from './lib/pages.ts'

const examples = Object.entries(
  import.meta.glob<Code>('./examples/**/*.tsx', {
    query: '?code',
    import: 'default',
    eager: true,
  }),
)
const written = Object.keys(import.meta.glob('./pages/**/*.mdx'))

describe('examples', () => {
  test.each(examples)('%s runs from its own code', async (_, { source }) => {
    const Component = await runCode(source)
    const { container } = render(
      <ToastProvider>
        <Component />
      </ToastProvider>,
    )
    await act(async () => {})
    expect(container.firstElementChild).not.toBeNull()
  })

  test.each(examples)('%s imports public files only', (_, { source }) => {
    const hidden = Object.entries(manifest.exports).flatMap(([path, target]) =>
      target === null ? [path.replace('.', manifest.name)] : [],
    )
    const imported = [...source.matchAll(/from '([^']+)'/g)].map(
      ([, path]) => path,
    )
    expect(imported.filter((path) => hidden.includes(path!))).toEqual([])
  })

  test('the example follows the code as you type, and undo brings it back', async () => {
    await act(async () => {
      render(<Example name="button/pending" />)
    })
    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }))
    const editor = await screen.findByRole('textbox', { name: 'Example code' })
    await userEvent.click(editor)
    await userEvent.keyboard('{Control>}a{/Control}')
    await userEvent.keyboard("export default () => 'Hello'")
    await screen.findByText('Hello')
    await userEvent.click(screen.getByRole('button', { name: 'Undo changes' }))
    await screen.findByRole('button', { name: 'Save' })
  })
})

describe('pages', () => {
  test('every written page is in the menu', () => {
    expect(written.toSorted()).toEqual(
      pages.map((page) => `./pages/${page.file}.mdx`).toSorted(),
    )
  })

  test.each(pages)('$path renders', async ({ path, title }) => {
    await loadPage(path)
    const page = pages.find((candidate) => candidate.path === path)!
    const { container } = render(
      <Suspense>
        <App path={path} />
      </Suspense>,
    )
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
