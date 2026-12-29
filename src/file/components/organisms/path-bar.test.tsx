import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import {
  PathBar,
  type PathBarProps,
} from '@memomori-app/shade/file/components/organisms/path-bar'

const { compact } = vi.hoisted(() => ({ compact: { current: false } }))
vi.mock('@memomori-app/shade/core/hooks/use-is-compact', () => ({
  useIsCompact: () => compact.current,
}))

afterEach(() => {
  cleanup()
  compact.current = false
})

const action = (label: string) => ({
  key: label,
  label,
  icon: null,
  onClick: () => {},
})

const directory: PathBarProps = {
  trail: {
    path: [
      { label: 'Files', href: '#files' },
      { label: 'Work', href: '#work' },
    ],
    actions: [action('Rename')],
  },
}

test('the open directory ends the trail as text, and its parents are links', () => {
  render(<PathBar {...directory} />)

  expect(screen.getByRole('link', { name: 'Files' })).toBeTruthy()
  expect(screen.queryByRole('link', { name: 'Work' })).toBeNull()
  expect(screen.getByText('Work').getAttribute('aria-current')).toBe('page')
  expect(screen.getByRole('button', { name: 'Directory actions' })).toBeTruthy()
})

test('beside a file every directory of the trail is a link', () => {
  render(<PathBar {...directory} file={{ fileName: 'notes.md' }} />)

  expect(screen.getByRole('link', { name: 'Work' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'File actions' })).toBeTruthy()
})

test('a phone shows the compact actions of a file, and links back to its directory', () => {
  compact.current = true
  render(
    <PathBar
      {...directory}
      file={{ fileName: 'notes.md' }}
      actions={<button type="button">Wide</button>}
      compactActions={<button type="button">Narrow</button>}
    />,
  )

  expect(screen.getByRole('link', { name: 'Work' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Narrow' })).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Wide' })).toBeNull()
})

test('a selection takes the bar over', () => {
  render(
    <PathBar
      {...directory}
      selection={{ count: 2, onClear: () => {}, actions: [] }}
    />,
  )

  expect(screen.getByText('2 selected')).toBeTruthy()
  expect(screen.queryByText('Files')).toBeNull()
})

test.each([true, false])(
  'the site menu comes after the page controls (phone: %s)',
  (phone) => {
    compact.current = phone
    render(
      <PathBar
        {...directory}
        controls={<button type="button">New</button>}
        siteMenu={<button type="button">Menu</button>}
      />,
    )

    expect(
      screen
        .getByRole('button', { name: 'Menu' })
        .compareDocumentPosition(screen.getByRole('button', { name: 'New' })) &
        Node.DOCUMENT_POSITION_PRECEDING,
    ).toBeTruthy()
  },
)
