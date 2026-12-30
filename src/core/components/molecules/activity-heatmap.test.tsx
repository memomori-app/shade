import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { ActivityHeatmap } from '@memomori-app/shade/core/components/molecules/activity-heatmap'

test('a day still to come keeps its place but says nothing', () => {
  const { container } = render(
    <ActivityHeatmap
      label="Changes"
      months={['Jan']}
      weeks={[
        Array.from({ length: 7 }, (_, day) => ({
          date: new Date(2026, 0, 5 + day),
          level: 1 as const,
          title: `Day ${day}`,
          future: day > 2,
        })),
      ]}
    />,
  )

  expect(container.querySelectorAll('[data-level]')).toHaveLength(3)
  expect(screen.queryByTitle('Day 2')).not.toBeNull()
  expect(screen.queryByTitle('Day 3')).toBeNull()
})

test('the rows are named after the days the weeks start with', () => {
  render(
    <ActivityHeatmap
      label="Changes"
      months={[]}
      weeks={[
        Array.from({ length: 7 }, (_, day) => ({
          date: new Date(2026, 0, 4 + day),
          level: 0 as const,
        })),
      ]}
    />,
  )

  expect(screen.getByText('Sun')).toBeTruthy()
  expect(screen.getByText('Tue')).toBeTruthy()
  expect(screen.queryByText('Mon')).toBeNull()
})
