import '../../../../.storybook/styles.css'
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
