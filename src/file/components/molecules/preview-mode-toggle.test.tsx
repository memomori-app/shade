import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { PreviewModeToggle } from '@memomori-app/shade/file/components/molecules/preview-mode-toggle'

function setup(enabled: boolean) {
  const onChange = vi.fn()
  render(<PreviewModeToggle enabled={enabled} onChange={onChange} />)
  return onChange
}

describe('PreviewModeToggle', () => {
  test('flips preview mode either way', () => {
    const onChange = setup(true)
    fireEvent.click(screen.getByRole('button', { name: 'Preview pane' }))
    cleanup()

    const onChangeBack = setup(false)
    fireEvent.click(screen.getByRole('button', { name: 'Preview pane' }))

    expect(onChange.mock.calls).toEqual([[false]])
    expect(onChangeBack.mock.calls).toEqual([[true]])
  })
})
