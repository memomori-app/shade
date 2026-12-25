import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { ErrorBoundary } from '@memomori-app/shade/core/components/atoms/error-boundary'

let errors: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  errors = vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  errors.mockRestore()
})

function renderFailing() {
  let fail = true
  function Chunk() {
    if (fail) throw new Error('chunk failed')
    return <p>loaded</p>
  }
  render(
    <ErrorBoundary fallback={(retry) => <button onClick={retry}>retry</button>}>
      <Chunk />
    </ErrorBoundary>,
  )
  return { recover: () => (fail = false) }
}

describe('ErrorBoundary', () => {
  test('retry clears the error and remounts the subtree', () => {
    const { recover } = renderFailing()
    expect(screen.getByText('retry')).toBeDefined()

    recover()
    fireEvent.click(screen.getByText('retry'))

    expect(screen.getByText('loaded')).toBeDefined()
    expect(screen.queryByText('retry')).toBeNull()
  })

  test('a retry that fails again shows the fallback again', () => {
    renderFailing()

    fireEvent.click(screen.getByText('retry'))

    expect(screen.getByText('retry')).toBeDefined()
    expect(screen.queryByText('loaded')).toBeNull()
  })
})
