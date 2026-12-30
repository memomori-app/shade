import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import {
  PathBar,
  type PathBarProps,
} from '@memomori-app/shade/file/components/organisms/path-bar'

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

test('the site menu comes after the page controls', () => {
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
})
