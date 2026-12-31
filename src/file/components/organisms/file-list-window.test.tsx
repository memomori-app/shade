import { render, screen, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { getBaseName } from '@memomori-app/shade/core/utils/path'
import { FileList } from '@memomori-app/shade/file/components/organisms/file-list'
import { FileListProvider } from '@memomori-app/shade/file/state/contexts/file-list-context'
import {
  entryName,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'
import { fileEntry } from '@memomori-app/shade/file/test-fixtures/list-entry'

vi.mock('@memomori-app/shade/file/components/molecules/file-row', () => ({
  FileRow: ({ entry }: { entry: ListEntry }) => (
    <div style={{ height: 40 }}>{entryName(entry)}</div>
  ),
}))

const PANE_HEIGHT = 400
const ROW_HEIGHT = 40

function renderInPane(count: number, height = PANE_HEIGHT, openPath?: string) {
  const entries = Array.from({ length: count }, (_, i) =>
    fileEntry(`note-${i}.md`),
  )
  const pane = (height: number) => (
    <div style={{ height, width: 400, overflowY: 'auto' }}>
      <FileListProvider
        value={{
          selected: new Set(),
          selecting: false,
          openPath,
          onOpen: () => {},
          getActions: () => [],
        }}
      >
        <FileList entries={entries} />
      </FileListProvider>
    </div>
  )
  const rendered = render(pane(height))
  return {
    ...rendered,
    resize: (height: number) => rendered.rerender(pane(height)),
  }
}

test('draws a window of rows, not the whole listing', async () => {
  const { container } = renderInPane(500)

  await waitFor(
    () => {
      const rows = container.querySelectorAll('[data-index]')
      expect(rows.length).toBeGreaterThan(0)
      expect(rows.length).toBeLessThan(40)
    },
    { interval: 1 },
  )

  expect(screen.getByText(getBaseName('note-0.md'))).toBeDefined()
  expect(screen.queryByText(getBaseName('note-499.md'))).toBeNull()
})

test('reserves the height of every row so the scrollbar tells the truth', async () => {
  const { container } = renderInPane(100)

  await waitFor(
    () => {
      const list = container.querySelector('[data-index]')?.parentElement
      expect(list).not.toBeNull()
      expect(Number.parseFloat(list!.style.height)).toBeGreaterThanOrEqual(
        100 * ROW_HEIGHT,
      )
    },
    { interval: 1 },
  )
})

test('a pane that has not been laid out yet does not give up on windowing', async () => {
  const { container, resize } = renderInPane(500, 0)
  expect(container.querySelectorAll('[data-index]').length).toBe(0)
  expect(screen.getByText(getBaseName('note-499.md'))).toBeDefined()

  resize(PANE_HEIGHT)

  await waitFor(
    () => {
      const rows = container.querySelectorAll('[data-index]')
      expect(rows.length).toBeGreaterThan(0)
      expect(rows.length).toBeLessThan(40)
      expect(screen.queryByText(getBaseName('note-499.md'))).toBeNull()
    },
    { interval: 1 },
  )
})

test('the open file is in view when the list first appears', async () => {
  renderInPane(500, PANE_HEIGHT, 'note-300.md')

  expect(await screen.findByText(getBaseName('note-300.md'))).toBeDefined()
})
