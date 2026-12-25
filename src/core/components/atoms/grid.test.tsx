import '../../../../.storybook/styles.css'
import type { ComponentProps } from 'react'
import { render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { Grid } from '@memomori-app/shade/core/components/atoms/grid'

afterEach(() => page.viewport(1280, 720))

function setup({
  width,
  ...props
}: Omit<ComponentProps<typeof Grid>, 'as'> & { width: number }) {
  render(
    <div style={{ width }}>
      <Grid as="ul" {...props} />
    </div>,
  )
  return () =>
    screen.getAllByRole('listitem').map((item) => {
      const { left, top, width } = item.getBoundingClientRect()
      const origin = item.parentElement!.getBoundingClientRect()
      return [left - origin.left, top - origin.top, width].map(Math.round)
    })
}

const items = ['a', 'b', 'c', 'd'].map((name) => (
  <li key={name} className="h-5">
    {name}
  </li>
))

test('columns stay equal when one holds a long word', () => {
  const boxes = setup({
    width: 300,
    columns: 3,
    children: [<li key="long">{'long'.repeat(50)}</li>, ...items.slice(1, 3)],
  })

  expect(boxes().map(([, , width]) => width)).toEqual([100, 100, 100])
})

test('a minimum width fits as many columns as there is room for', () => {
  const boxes = setup({ width: 330, columns: { min: 25 }, children: items })

  expect(boxes()).toEqual([
    [0, 0, 110],
    [110, 0, 110],
    [220, 0, 110],
    [0, 20, 110],
  ])
})

test('a column never outgrows a grid narrower than its minimum', () => {
  const boxes = setup({
    width: 80,
    columns: { min: 25 },
    children: items.slice(0, 1),
  })

  expect(boxes()).toEqual([[0, 0, 80]])
})

test('listed columns mix a fixed width with one that fills the rest', () => {
  const boxes = setup({
    width: 300,
    columns: [25, 'fill'],
    gap: 4,
    rowGap: 1,
    children: items,
  })

  expect(boxes()).toEqual([
    [0, 0, 100],
    [116, 0, 184],
    [0, 24, 100],
    [116, 24, 184],
  ])
})

test('columns and gaps change at their breakpoint', async () => {
  const boxes = setup({
    width: 316,
    columns: { base: 1, lg: 2 },
    gap: { base: 1, lg: 4 },
    children: items.slice(0, 2),
  })

  expect(boxes()).toEqual([
    [0, 0, 150],
    [166, 0, 150],
  ])

  await page.viewport(375, 700)
  expect(boxes()).toEqual([
    [0, 0, 316],
    [0, 24, 316],
  ])
})

test('a grid inside a responsive grid keeps its own columns', () => {
  render(
    <div style={{ width: 400 }}>
      <Grid columns={{ base: 1, lg: 2 }}>
        <Grid as="ul" columns={1}>
          {items.slice(0, 2)}
        </Grid>
      </Grid>
    </div>,
  )

  const widths = screen
    .getAllByRole('listitem')
    .map((item) => item.getBoundingClientRect().width)
  expect(widths).toEqual([200, 200])
})
