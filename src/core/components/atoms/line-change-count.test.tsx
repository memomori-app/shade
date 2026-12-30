import { render } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { LineChangeCount } from '@memomori-app/shade/core/components/atoms/line-change-count'

describe('LineChangeCount', () => {
  test('shows the lines added and removed', () => {
    const { container } = render(
      <LineChangeCount changes={{ added: 12, removed: 3 }} />,
    )

    expect(container.textContent).toBe('+12−3')
  })

  test('leaves out the side that did not change', () => {
    const { container } = render(
      <LineChangeCount changes={{ added: 0, removed: 7 }} />,
    )

    expect(container.textContent).toBe('−7')
  })

  test('a save that changed no lines, or one the server did not count, shows nothing', () => {
    const { container: none } = render(
      <LineChangeCount changes={{ added: 0, removed: 0 }} />,
    )
    const { container: unknown } = render(
      <LineChangeCount changes={undefined} />,
    )

    expect(none.textContent).toBe('')
    expect(unknown.textContent).toBe('')
  })
})
