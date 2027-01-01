import '../../../../test-styles.css'
import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { Table } from '@memomori-app/shade/core/components/atoms/table'

test('each cell lines up with its header, however long the row', () => {
  render(
    <Table
      label="Plants"
      rows={['Fern', 'Monstera '.repeat(60)]}
      rowKey={(name) => name}
      columns={[
        {
          header: 'Name',
          cell: (name) => <span className="block truncate">{name}</span>,
        },
        { header: 'Watered', width: 28, cell: () => 'today' },
        { header: 'Pots', width: 20, cell: () => '2' },
      ]}
    />,
  )

  const [header, ...rows] = within(
    screen.getByRole('table', { name: 'Plants' }),
  ).getAllByRole('row')
  const lefts = (row: HTMLElement) =>
    Array.from(row.children, (cell) => cell.getBoundingClientRect().left)

  expect(rows).toHaveLength(2)
  for (const row of rows) expect(lefts(row)).toEqual(lefts(header))
})

test('a hidden header still names its column', () => {
  render(
    <Table
      label="Plants"
      rows={['Fern']}
      rowKey={(name) => name}
      columns={[
        { header: 'Name', cell: (name) => name },
        {
          header: 'Actions',
          headerHidden: true,
          width: 9,
          cell: () => <button type="button">Remove</button>,
        },
      ]}
    />,
  )

  const header = screen.getByRole('columnheader', { name: 'Actions' })
  expect(header.firstElementChild!.getBoundingClientRect().width).toBe(1)
})

test('a column hides when the table is narrow, even on a wide screen', () => {
  const table = (width: number) => (
    <div style={{ width }}>
      <Table
        label="Plants"
        headerFrom="lg"
        rows={['Fern']}
        rowKey={(name) => name}
        columns={[
          { header: 'Name', cell: (name) => name },
          { header: 'Watered', width: 28, from: 'lg', cell: () => 'today' },
        ]}
      />
    </div>
  )
  const { rerender } = render(table(370))
  expect(screen.queryByRole('columnheader')).toBeNull()
  expect(screen.getAllByRole('cell')).toHaveLength(1)

  rerender(table(700))
  expect(screen.getAllByRole('columnheader')).toHaveLength(2)
  expect(screen.getAllByRole('cell')).toHaveLength(2)
})
