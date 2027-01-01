import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, onTestFinished, test, vi } from 'vitest'
import { page } from 'vitest/browser'
import {
  PathBar,
  type PathBarProps,
} from '@memomori-app/shade/file/components/organisms/path-bar'

afterEach(() => page.viewport(1280, 900))

const action = (label: string) => ({
  key: label,
  label,
  icon: null,
  onClick: () => {},
})

const directory: PathBarProps = {
  path: [
    { label: 'Files', href: '#files' },
    { label: 'Work', href: '#work' },
  ],
  menu: [action('Rename')],
}

test('the open directory ends the path as text, and its parents are links', () => {
  render(<PathBar {...directory} />)

  expect(screen.getByRole('link', { name: 'Files' })).toBeTruthy()
  expect(screen.queryByRole('link', { name: 'Work' })).toBeNull()
  expect(screen.getByText('Work').getAttribute('aria-current')).toBe('page')
  expect(screen.getByRole('button', { name: 'Directory actions' })).toBeTruthy()
})

test('beside a file every directory of the path is a link', () => {
  render(<PathBar {...directory} file={{ fileName: 'notes.md' }} />)

  expect(screen.getByRole('link', { name: 'Work' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'File actions' })).toBeTruthy()
})

test('the end slot comes after the page controls', () => {
  render(
    <PathBar
      {...directory}
      controls={<button type="button">New</button>}
      end={<button type="button">Menu</button>}
    />,
  )

  expect(
    screen
      .getByRole('button', { name: 'Menu' })
      .compareDocumentPosition(screen.getByRole('button', { name: 'New' })) &
      Node.DOCUMENT_POSITION_PRECEDING,
  ).toBeTruthy()
})

const sort = {
  options: [
    { label: 'Name', field: 'file_name' },
    { label: 'Updated', field: 'updated_at' },
  ],
  field: 'updated_at',
  direction: 'desc' as const,
  onSort: vi.fn(),
}

test('the narrow bar names the folder, and its menu goes to any folder above', async () => {
  const openFiles = vi.fn()
  render(
    <PathBar
      path={[{ label: 'Files', onClick: openFiles }, { label: 'Work' }]}
      narrow
      sort={sort}
    />,
  )

  fireEvent.click(screen.getByRole('button', { name: 'Work' }))
  const current = await screen.findByRole('menuitem', { name: 'Work' })
  expect(current.getAttribute('aria-current')).toBe('true')
  fireEvent.click(screen.getByRole('menuitem', { name: 'Files' }))

  expect(openFiles).toHaveBeenCalledTimes(1)
})

test('the narrow bar puts the leading slot before the folder name', () => {
  render(
    <PathBar
      path={[{ label: 'Files', href: '#files' }, { label: 'Work' }]}
      narrow
      leading={<button type="button">Hide</button>}
      sort={sort}
    />,
  )

  expect(
    screen.getAllByRole('button').map((button) => button.textContent),
  ).toEqual(['Hide', 'Work', ''])
})

test('on a phone the folder menu also holds the actions of the folder', async () => {
  await page.viewport(390, 844)
  const rename = vi.fn()
  render(
    <PathBar
      path={[{ label: 'Files', href: '#files' }, { label: 'Work' }]}
      menu={[{ ...action('Rename'), onClick: rename }]}
      sort={sort}
    />,
  )

  fireEvent.click(screen.getByRole('button', { name: 'Work' }))
  const items = await screen.findAllByRole('menuitem')
  expect(items.map((item) => item.textContent)).toEqual([
    'Files',
    'Work',
    'Rename',
  ])
  fireEvent.click(items[2])
  expect(rename).toHaveBeenCalledOnce()
})

test('at the root the narrow bar has nothing to open', () => {
  render(<PathBar path={[{ label: 'Files' }]} narrow sort={sort} />)

  expect(screen.queryByRole('button', { name: 'Files' })).toBeNull()
  expect(screen.getByText('Files').closest('[aria-current]')).not.toBeNull()
})

test('the sort menu marks the current column and reports the picked one', async () => {
  render(<PathBar path={[{ label: 'Files' }]} narrow sort={sort} />)

  fireEvent.click(screen.getByRole('button', { name: 'Sort' }))
  const updated = await screen.findByRole('menuitem', { name: /Updated/ })
  expect(updated.getAttribute('aria-current')).toBe('true')
  expect(screen.getByLabelText('Descending')).toBeTruthy()
  fireEvent.click(updated)

  expect(sort.onSort).toHaveBeenCalledWith('updated_at')
})

test('on a phone a page names only the way back, and its menu stays', async () => {
  await page.viewport(390, 844)
  render(<PathBar {...directory} end={<button type="button">Menu</button>} />)

  expect(screen.getByRole('link', { name: 'Back to Files' })).toBeTruthy()
  expect(screen.queryByText('Work')).toBeNull()
  expect(screen.getByRole('button', { name: 'Directory actions' })).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Menu' })).toBeNull()
})

test('on a phone a page with nothing above it shows its name and the end slot', async () => {
  await page.viewport(390, 844)
  render(
    <PathBar
      path={[{ label: 'Publish' }]}
      end={<button type="button">Menu</button>}
    />,
  )

  expect(screen.getByText('Publish').getAttribute('aria-current')).toBe('page')
  expect(screen.getByRole('button', { name: 'Menu' })).toBeTruthy()
})

test('a menu that is not about a file says what it is about', () => {
  render(
    <PathBar
      path={[{ label: 'Publish', href: '#publish' }]}
      file={{ fileName: 'notes.example.com', menuLabel: 'Site actions' }}
      menu={[action('Edit')]}
    />,
  )

  expect(screen.getByRole('button', { name: 'Site actions' })).toBeTruthy()
})

test('a folder with only an address opens from the menu and from the way back', async () => {
  onTestFinished(() => history.replaceState(null, '', location.pathname))
  const { unmount } = render(<PathBar {...directory} narrow />)
  fireEvent.click(screen.getByRole('button', { name: 'Work' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Files' }))
  expect(location.hash).toBe('#files')
  unmount()

  history.replaceState(null, '', location.pathname)
  await page.viewport(390, 844)
  render(<PathBar {...directory} />)
  fireEvent.click(await screen.findByRole('link', { name: 'Back to Files' }))
  expect(location.hash).toBe('#files')
})
