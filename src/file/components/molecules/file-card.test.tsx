import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { FileCard } from '@memomori-app/shade/file/components/molecules/file-card'
import {
  FileListProvider,
  type FileListContextValue,
} from '@memomori-app/shade/file/state/contexts/file-list-context'
import { directoryEntryFixture } from '@memomori-app/shade/file/test-fixtures/list-entry'
import { TestRowSheetProvider } from '@memomori-app/shade/file/test-fixtures/row-sheet'

const docs = directoryEntryFixture('docs')

function renderCard(overrides: Partial<FileListContextValue> = {}) {
  const value: FileListContextValue = {
    selected: new Set(),
    selecting: false,
    onOpen: () => {},
    getActions: () => [],
    ...overrides,
  }
  return render(
    <FileListProvider value={value}>
      <FileCard entry={docs} />
    </FileListProvider>,
    { wrapper: TestRowSheetProvider },
  )
}

describe('FileCard', () => {
  test('pressing a directory card prefetches its listing before the click lands', () => {
    const onPrefetch = vi.fn()
    renderCard({ onPrefetch })

    fireEvent.pointerDown(screen.getByText('docs'))

    expect(onPrefetch).toHaveBeenCalledWith(docs)
  })

  test('opens the directory on click', () => {
    const onOpen = vi.fn()
    renderCard({ onOpen })

    fireEvent.click(screen.getByText('docs'))

    expect(onOpen).toHaveBeenCalledWith(docs)
  })
  test('a card is a link the keyboard can reach', () => {
    renderCard({ getEntryHref: () => '/files/docs' })

    const card = screen.getByRole('link')
    card.focus()

    expect(card.getAttribute('href')).toBe('/files/docs')
    expect(document.activeElement).toBe(card)
  })
})
