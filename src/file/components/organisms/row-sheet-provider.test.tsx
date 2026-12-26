import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest'
import { loadSheet } from '@memomori-app/shade/core/components/atoms/sheet'
import { RowSheetProvider } from '@memomori-app/shade/file/components/organisms/row-sheet-provider'
import {
  useRowSheet,
  type ActionSource,
} from '@memomori-app/shade/file/state/contexts/row-sheet-context'

beforeAll(async () => {
  await loadSheet()
})

afterEach(cleanup)

function Row({ source }: { source: ActionSource }) {
  const controller = useRowSheet()
  return (
    <button type="button" onClick={() => controller.open(source)}>
      row
    </button>
  )
}

function renderRow(source: ActionSource) {
  return render(
    <RowSheetProvider scope="/">
      <Row source={source} />
    </RowSheetProvider>,
  )
}

describe('RowSheetProvider', () => {
  test('open stores the accessor instead of running it as a state updater', () => {
    const source = vi.fn(() => [
      { key: 'delete', label: 'Delete', icon: null, onClick: () => {} },
    ])
    renderRow(source)

    fireEvent.click(screen.getByRole('button', { name: 'row' }))

    expect(screen.getByRole('button', { name: /Delete/ })).toBeDefined()
    expect(source.mock.calls.every((call) => call.length === 0)).toBe(true)
  })

  test('navigating closes an open sheet', () => {
    const source: ActionSource = () => [
      { key: 'delete', label: 'Delete', icon: null, onClick: () => {} },
    ]
    const { rerender } = renderRow(source)
    fireEvent.click(screen.getByRole('button', { name: 'row' }))
    expect(screen.getByRole('button', { name: /Delete/ })).toBeDefined()

    rerender(
      <RowSheetProvider scope="/photos">
        <Row source={source} />
      </RowSheetProvider>,
    )

    expect(screen.queryByRole('button', { name: /Delete/ })).toBeNull()
  })
})
