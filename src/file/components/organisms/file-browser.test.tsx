import type { ComponentProps } from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, onTestFinished, test, vi } from 'vitest'
import { FileBrowser } from '@memomori-app/shade/file/components/organisms/file-browser'
import {
  CREATED_COLUMN,
  SIZE_COLUMN,
  SORTED_SIZE_COLUMN,
  UPDATED_COLUMN,
} from '@memomori-app/shade/file/state/domain/columns'
import type { ListEntry } from '@memomori-app/shade/file/state/domain/list-entry'
import { fileEntry } from '@memomori-app/shade/file/test-fixtures/list-entry'

const entry = fileEntry('photos/beach.jpg')

function renderListing({
  list,
  ...overrides
}: Partial<
  Omit<ComponentProps<typeof FileBrowser<ListEntry, string>>, 'list'>
> & {
  list?: Partial<ComponentProps<typeof FileBrowser>['list']>
} = {}) {
  render(
    <FileBrowser
      labels={{
        loading: 'Loading directory',
        error: { title: 'Couldn’t load this directory.' },
        count: (count: number) => (count === 1 ? '1 item' : `${count} items`),
      }}
      listing="photos"
      ready
      list={{
        selected: new Set(),
        selecting: false,
        onOpen: () => {},
        getActions: () => [],
        ...list,
      }}
      entries={[entry]}
      selection={{ count: 0, onClear: () => {}, actions: [] }}
      emptyState="Nothing here"
      {...overrides}
    />,
  )
}

describe('FileBrowser states', () => {
  test('an empty listing shows the empty state, but not while it loads', () => {
    renderListing({ entries: [] })
    expect(screen.getByText('Nothing here')).toBeDefined()
  })

  test('a loading listing announces itself instead of claiming to be empty', () => {
    renderListing({ entries: [], isLoading: true, ready: false })
    expect(screen.getByRole('status').textContent).toBe('Loading directory')
    expect(screen.queryByText('Nothing here')).toBeNull()
  })

  test('a failed listing offers a retry', () => {
    const onRetry = vi.fn()
    renderListing({ entries: [], isError: true, onRetry })

    fireEvent.click(screen.getByRole('button', { name: /again|retry/i }))

    expect(onRetry).toHaveBeenCalledOnce()
  })

  test('a failed listing still says so while files upload into it', () => {
    renderListing({
      entries: [],
      isError: true,
      list: { uploads: new Map([['photos/sea.jpg', { percent: 40 }]]) },
    })

    expect(screen.getByRole('alert')).toBeDefined()
    expect(screen.getByText('sea.jpg')).toBeDefined()
  })

  test.each(['list', 'grid'] as const)(
    'a file that is being replaced shows its progress in a %s',
    (viewMode) => {
      renderListing({
        viewMode,
        list: { uploads: new Map([[entry.path, { percent: 40 }]]) },
      })

      expect(screen.getByText('Uploading · 40%')).toBeDefined()
    },
  )

  test('a click meant for the last listing does not open a row of this one', () => {
    const onOpen = vi.fn()
    renderListing({ ready: false, list: { onOpen } })

    fireEvent.click(screen.getByText('beach.jpg'))

    expect(onOpen).not.toHaveBeenCalled()
  })
})

describe('FileBrowser columns', () => {
  test('sorts by the columns that have a field, and labels the others', () => {
    const onSort = vi.fn()
    renderListing({
      columns: [CREATED_COLUMN, UPDATED_COLUMN, SIZE_COLUMN],
      sort: { field: 'updated_at', direction: 'desc', onSort },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Created' }))
    expect(onSort).toHaveBeenCalledWith('created_at')
    expect(screen.getByText('Size')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Size' })).toBeNull()
  })

  test('sorts by size when the app can', () => {
    const onSort = vi.fn()
    renderListing({
      columns: [SORTED_SIZE_COLUMN],
      sort: { field: 'file_name', direction: 'asc', onSort },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Size' }))
    expect(onSort).toHaveBeenCalledWith('size')
  })
})

describe('FileBrowser renderers', () => {
  test('an app draws its own icon and mark beside the name', () => {
    renderListing({
      list: {
        renderIcon: () => <i data-testid="icon" />,
        renderMark: () => <b>Shared</b>,
      },
    })

    expect(screen.getAllByTestId('icon').length).toBeGreaterThan(0)
    expect(screen.getByText('Shared')).toBeDefined()
  })

  test('a grid draws the thumbnail the app gives it', () => {
    renderListing({
      viewMode: 'grid',
      list: { renderThumbnail: ({ path }) => <img alt={path} /> },
    })

    expect(screen.getByAltText('photos/beach.jpg')).toBeDefined()
  })
})

test('switching between list and grid stays at the top, and a newly previewed file is still shown', async () => {
  const style = document.createElement('style')
  style.textContent =
    '[data-file-grid]{display:grid;grid-template-columns:repeat(3,1fr)}[data-index]{position:absolute;top:0}'
  document.head.append(style)
  onTestFinished(() => style.remove())
  const entries = Array.from({ length: 200 }, (_, i) =>
    fileEntry(`note-${i}.md`),
  )
  const browser = (viewMode: 'list' | 'grid', previewId: string) => (
    <div
      data-testid="pane"
      style={{ height: 600, width: 700, overflowY: 'auto' }}
    >
      <FileBrowser
        labels={{
          loading: 'Loading',
          error: { title: 'Failed' },
          count: String,
        }}
        listing="notes"
        ready
        list={{
          selected: new Set(),
          selecting: false,
          previewId,
          onOpen: () => {},
          getActions: () => [],
        }}
        entries={entries}
        selection={{ count: 0, onClear: () => {}, actions: [] }}
        emptyState="Nothing here"
        viewMode={viewMode}
      />
    </div>
  )
  const rows = () =>
    waitFor(() => expect(document.querySelector('[data-index]')).not.toBeNull())
  const { rerender } = render(browser('list', entries[9].id))
  await rows()
  const pane = screen.getByTestId('pane')
  expect(pane.scrollTop).toBe(0)

  rerender(browser('grid', entries[9].id))
  await rows()
  await new Promise((resolve) => setTimeout(resolve, 100))
  expect(pane.scrollTop).toBe(0)

  rerender(browser('grid', entries[150].id))
  await waitFor(() => expect(pane.scrollTop).toBeGreaterThan(1000))
})
