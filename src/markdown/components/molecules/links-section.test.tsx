import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import {
  LinksSection,
  type SectionLink,
} from '@memomori-app/shade/markdown/components/molecules/links-section'

function link(label: string, problem?: SectionLink['problem']): SectionLink {
  return { id: label, label, problem }
}

describe('LinksSection', () => {
  test('every row is a button, and a broken or ambiguous one says so in its colour', () => {
    render(
      <LinksSection
        title="Internal links"
        links={[
          link('clear'),
          link('someday', 'broken'),
          link('reading', 'ambiguous'),
        ]}
        onNavigate={() => {}}
      />,
    )

    const clear = screen.getByRole('button', { name: 'clear' })
    expect(clear.innerHTML).not.toContain('text-wiki')
    expect(screen.getByText('someday').className).toContain('text-wiki-broken')
    expect(screen.getByText('reading').className).toContain(
      'text-wiki-ambiguous',
    )
    expect(screen.queryByRole('link')).toBeNull()
  })

  test('clicking a row, broken or not, navigates to that link', () => {
    const onNavigate = vi.fn()
    const someday = link('someday', 'broken')
    render(
      <LinksSection
        title="Internal links"
        links={[link('clear'), someday]}
        onNavigate={onNavigate}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'someday' }))

    expect(onNavigate).toHaveBeenCalledExactlyOnceWith(someday)
  })

  test('takes no room without links', () => {
    const { container } = render(
      <LinksSection title="Internal links" links={[]} onNavigate={() => {}} />,
    )

    expect(container.innerHTML).toBe('')
  })
})
