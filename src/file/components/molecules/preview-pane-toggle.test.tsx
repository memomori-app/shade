import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { PreviewPaneToggle } from '@memomori-app/shade/file/components/molecules/preview-pane-toggle'

function setup(enabled: boolean) {
  const onChange = vi.fn()
  render(<PreviewPaneToggle enabled={enabled} onChange={onChange} />)
  return onChange
}

describe('PreviewPaneToggle', () => {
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
