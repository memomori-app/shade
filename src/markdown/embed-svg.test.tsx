import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import '../../.storybook/styles.css'

test('an embed stretches its drawing and diagrams to its width but leaves icons at their own size', () => {
  const svg = (id: string) => (
    <svg data-testid={id} width={100} height={50} viewBox="0 0 100 50" />
  )
  render(
    <div className="embed-container" style={{ width: 480 }}>
      {svg('drawing')}
      <div className="mermaid">{svg('diagram')}</div>
      <p>
        <Spinner size={24} data-testid="icon" />
      </p>
    </div>,
  )
  const size = (id: string) => {
    const { width, height } = getComputedStyle(screen.getByTestId(id))
    return `${width} ${height}`
  }

  expect(size('drawing')).toBe('480px 240px')
  expect(size('diagram')).toBe('480px 240px')
  expect(size('icon')).toBe('24px 24px')
})
