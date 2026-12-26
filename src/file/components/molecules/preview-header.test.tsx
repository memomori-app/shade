import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { PreviewHeader } from '@memomori-app/shade/file/components/molecules/preview-header'

describe('PreviewHeader', () => {
  test('a plain click opens through the router rather than the browser', () => {
    const onClick = vi.fn()
    render(
      <PreviewHeader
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

  test('offers no link without one', () => {
    render(<PreviewHeader fileName="notes.md" onClose={() => {}} />)

    expect(screen.queryByRole('link')).toBeNull()
  })
})
