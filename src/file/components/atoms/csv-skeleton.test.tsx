import { render } from '@testing-library/react'
import { expect, test } from 'vitest'
import { CsvSkeleton } from '@memomori-app/shade/file/components/atoms/csv-skeleton'
import { CsvTable } from '@memomori-app/shade/file/components/organisms/csv-table'
import '../../../../.storybook/styles.css'

test('the skeleton draws its lines where the table draws them, so the grid holds still when the rows land', () => {
  const frame = { display: 'flex', width: 600, height: 300 }
  const { container: skeleton } = render(
    <div style={frame}>
      <CsvSkeleton />
    </div>,
  )
  const { container: table } = render(
    <div style={frame}>
      <CsvTable content={'a,b\n1,2\n3,4'} delimiter="," />
    </div>,
  )
  const box = (element: Element) => element.getBoundingClientRect()

  const [header, first, second] =
    skeleton.querySelector('[role="status"]')!.children
  const rows = table.querySelectorAll('tr')

  expect(box(header!).height).toBeCloseTo(box(rows[0]!).height, 0)
  expect(box(first!).height).toBeCloseTo(box(rows[1]!).height, 0)
  expect(box(second!).height).toBeCloseTo(box(rows[2]!).height, 0)
  expect(box(header!.children[1]!).x - box(skeleton).x).toBeCloseTo(
    box(rows[0]!.children[1]!).x - box(table).x,
    0,
  )
})
