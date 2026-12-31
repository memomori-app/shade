import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { PreviewPaneHeader } from '@memomori-app/shade/file/components/molecules/preview-pane-header'

describe('PreviewPaneHeader', () => {
  test('a plain click opens through the router rather than the browser', () => {
    const onClick = vi.fn()
    render(
      <PreviewPaneHeader
        fileName="notes.md"
        onClose={() => {}}
        links={[
          { label: 'View', icon: null, href: '/files/notes.md', onClick },
        ]}
      />,
    )

    const view = screen.getByRole('link', { name: /View/ })
    expect(view.getAttribute('href')).toBe('/files/notes.md')
    fireEvent.click(view, { button: 0 })

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('renaming keeps the extension', () => {
    const onSubmitRename = vi.fn()
    render(
      <PreviewPaneHeader
        fileName="work/notes.md"
        onClose={() => {}}
        editing
        onSubmitRename={onSubmitRename}
        onCancelRename={() => {}}
      />,
    )

    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'plan' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onSubmitRename).toHaveBeenCalledWith('plan.md')
  })
})
