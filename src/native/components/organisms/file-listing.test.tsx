import type { ReactNode } from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import {
  directoryEntryFixture,
  fileEntry,
} from '@memomori-app/shade/file/test-fixtures/list-entry'
import {
  entryKey,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'
import { Text } from '@memomori-app/shade/native/components/atoms/text'
import { FileListing } from '@memomori-app/shade/native/components/organisms/file-listing'
import { renameAction } from '@memomori-app/shade/native/lib/entry-actions'
import { ThemeProvider } from '@memomori-app/shade/native/state/contexts/theme-context'

const directory = directoryEntryFixture('trips')
const file = fileEntry('ferns.md')

type Props = Partial<Parameters<typeof FileListing<ListEntry>>[0]>

function listing(props: Props) {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <FileListing
          listing="garden"
          labels={{ loading: 'Loading', error: { title: 'Failed' } }}
          entries={[directory, file]}
          selected={new Set()}
          onOpen={() => {}}
          emptyState={<Text>Nothing here</Text>}
          {...props}
        />
      </ThemeProvider>
    </SafeAreaProvider>
  )
}

const row = (name: RegExp, role = 'button') => screen.getByRole(role, { name })

async function hold(target: HTMLElement) {
  fireEvent.mouseDown(target)
  await new Promise((resolve) => setTimeout(resolve, 600))
  fireEvent.mouseUp(target)
  fireEvent.click(target)
}

test('a tap opens an entry', () => {
  const onOpen = vi.fn()
  const onToggleSelect = vi.fn()
  render(listing({ onOpen, onToggleSelect }))
  fireEvent.click(row(/^ferns\.md/))

  expect(onOpen).toHaveBeenCalledExactlyOnceWith(file)
  expect(onToggleSelect).not.toHaveBeenCalled()
})

test('holding an entry selects it and does not open it', async () => {
  const onOpen = vi.fn()
  const onToggleSelect = vi.fn()
  render(listing({ onOpen, onToggleSelect }))
  await hold(row(/^ferns\.md/))

  expect(onToggleSelect).toHaveBeenCalledExactlyOnceWith(file)
  expect(onOpen).not.toHaveBeenCalled()
})

test('while selecting, a tap checks an entry and the menus are gone', () => {
  const onOpen = vi.fn()
  const onToggleSelect = vi.fn()
  render(
    listing({
      onOpen,
      onToggleSelect,
      selected: new Set([entryKey(directory)]),
      getActions: () => [renameAction(() => {})],
    }),
  )
  expect(row(/^trips/, 'checkbox').getAttribute('aria-checked')).toBe('true')
  expect(screen.queryByRole('button', { name: /^Actions/ })).toBeNull()
  fireEvent.click(row(/^ferns\.md/, 'checkbox'))

  expect(onToggleSelect).toHaveBeenCalledExactlyOnceWith(file)
  expect(onOpen).not.toHaveBeenCalled()
})

test('a menu acts on the entry it was opened for', async () => {
  const rename = vi.fn()
  render(
    listing({ getActions: (entry) => [renameAction(() => rename(entry.id))] }),
  )
  fireEvent.click(row(/^Actions for ferns\.md/))
  fireEvent.click(await screen.findByRole('button', { name: 'Rename' }))

  await waitFor(() => expect(rename).toHaveBeenCalledExactlyOnceWith(file.id))
})

test('an entry without actions has no menu', () => {
  render(listing({ getActions: () => [] }))
  expect(screen.queryByRole('button', { name: /^Actions/ })).toBeNull()
})

test('taps on a listing that is not ready do nothing', () => {
  const onOpen = vi.fn()
  render(listing({ onOpen, ready: false }))
  fireEvent.click(row(/^ferns\.md/))

  expect(onOpen).not.toHaveBeenCalled()
})

test('a renamed entry shows its new name before the server answers', () => {
  render(listing({ renameNames: new Map([[file.id, 'moss.md']]) }))
  expect(row(/^moss\.md/)).toBeTruthy()
})

test('an empty listing shows why it is empty', () => {
  const { rerender } = render(listing({ entries: [], isLoading: true }))
  expect(screen.getByLabelText('Loading')).toBeTruthy()

  rerender(listing({ entries: [], isError: true }))
  expect(screen.getByText('Failed')).toBeTruthy()

  rerender(listing({ entries: [] }))
  expect(screen.getByText('Nothing here')).toBeTruthy()
})

test('checking an entry redraws that entry alone', () => {
  const renderMark = vi.fn<(entry: ListEntry) => ReactNode>(() => null)
  const props = { renderMark, onToggleSelect: () => {} }
  const { rerender } = render(
    listing({ ...props, selected: new Set([entryKey(directory)]) }),
  )
  renderMark.mockClear()
  rerender(
    listing({
      ...props,
      selected: new Set([entryKey(directory), entryKey(file)]),
    }),
  )

  expect(new Set(renderMark.mock.calls.map(([entry]) => entry))).toEqual(
    new Set([file]),
  )
})
