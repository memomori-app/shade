import { useState } from 'react'
import { act, render, screen } from '@testing-library/react'
import { page, userEvent } from 'vitest/browser'
import { expect, test } from 'vitest'
import '../../../../test-styles.css'
import { CsvTable } from '@memomori-app/shade/file/components/organisms/csv-table'
import { useTextEditor } from '@memomori-app/shade/file/test-fixtures/use-text-editor'

const ROWS = [
  'item,note',
  ...Array.from({ length: 2000 }, (_, row) =>
    row % 900 === 5 ? `Row ${row},Needle ${row}` : `Row ${row},`,
  ),
].join('\n')

function setup(unlocked: boolean) {
  let unlock = () => {}
  let find = () => {}
  function Host() {
    const { text, editor } = useTextEditor(ROWS)
    const [editable, setEditable] = useState(unlocked)
    const [finding, setFinding] = useState(0)
    unlock = () => act(() => setEditable(true))
    find = () => act(() => setFinding(finding + 1))
    return (
      <div style={{ height: 300, display: 'flex', flexDirection: 'column' }}>
        <CsvTable
          content={text}
          delimiter=","
          editor={editable ? editor : undefined}
          autoFocus
          find={
            finding
              ? { focusSignal: finding, onClose: () => setFinding(0) }
              : undefined
          }
        />
      </div>
    )
  }
  render(<Host />)
  return { unlock: () => unlock(), find: () => find() }
}

const found = () => document.querySelector('[data-found]')?.textContent

const label = () => document.activeElement?.getAttribute('aria-label')

test('find reaches rows that are not drawn', async () => {
  const { find } = setup(false)
  find()
  await userEvent.keyboard('needle')
  expect(found()).toBe('Needle 5')
  await screen.findByText('1 of 3')
  await userEvent.keyboard('{Enter}')
  expect(found()).toBe('Needle 905')
  const cell = document.querySelector('[data-found]')!.getBoundingClientRect()
  const header = document.querySelector('thead')!.getBoundingClientRect()
  expect(cell.top).toBeGreaterThanOrEqual(Math.floor(header.bottom))
  expect(cell.bottom).toBeLessThan(300)
  await userEvent.keyboard('{Shift>}{Enter}{Enter}{/Shift}')
  expect(found()).toBe('Needle 1805')
})

test('find follows the order of a sorted table', async () => {
  const { find } = setup(false)
  const sort = page.getByRole('button', { name: 'note' })
  await userEvent.click(sort)
  await userEvent.click(sort)
  find()
  await userEvent.keyboard('needle')
  expect(found()).toBe('Needle 1805')
})

test('closing find puts the caret in the cell it found', async () => {
  const { find } = setup(true)
  find()
  await userEvent.keyboard('needle 905{Escape}')
  expect(label()).toBe('note, row 906')
  find()
  await userEvent.keyboard('nothing like it')
  await screen.findByText('No matches')
  await userEvent.keyboard('{Escape}')
  expect(label()).toBe('note, row 906')
})

test('a table that becomes editable takes the caret to the first row in view', async () => {
  const { unlock } = setup(false)
  const scroller = document.querySelector<HTMLElement>('.overflow-auto')!
  act(() => {
    scroller.scrollTop = 2800
  })
  await screen.findByText('Row 100')
  unlock()
  expect(label()).toBe('item, row 101')
  expect(scroller.scrollTop).toBe(2800)
})
