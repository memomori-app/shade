import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { BacklinksSection } from '@memomori-app/shade/markdown/components/molecules/backlinks-section'

const links = [
  {
    id: 'a',
    path: 'notes/side-projects.md',
    kinds: ['link' as const],
    context: null,
  },
]

function sources(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: String(i),
    path: `daily/${i}.md`,
    kinds: ['link' as const],
    context: null,
  }))
}

describe('BacklinksSection', () => {
  test('a click opens the source in the app, and the row is a real link', () => {
    const onOpen = vi.fn()
    render(
      <BacklinksSection
        title="Linked from"
        links={links}
        hasMore={false}
        hrefFor={(path) => `/files/${path}`}
        onOpen={onOpen}
      />,
    )

    const row = screen.getByRole('link', { name: /side-projects/ })
    expect(row.getAttribute('href')).toBe('/files/notes/side-projects.md')

    fireEvent.click(row)
    expect(onOpen).toHaveBeenCalledWith('notes/side-projects.md')
  })

  test('nothing renders when no note links here', () => {
    const { container } = render(
      <BacklinksSection
        title="Linked from"
        links={[]}
        hasMore={false}
        hrefFor={() => ''}
        onOpen={() => {}}
      />,
    )
    expect(container.textContent).toBe('')
  })

  test('a row shows the line that links here, with the link read as its label', () => {
    render(
      <BacklinksSection
        title="Linked from"
        links={[
          {
            ...links[0]!,
            kinds: ['embed', 'link'],
            context: {
              before: 'water ',
              link: '[[target|the plants]]',
              after: ' **daily**',
            },
          },
        ]}
        hasMore={false}
        hrefFor={() => ''}
        onOpen={() => {}}
      />,
    )

    expect(screen.getByText('the plants').parentElement?.textContent).toBe(
      'water the plants daily',
    )
    expect(screen.getByText('Embed')).toBeDefined()
  })

  test('every loaded source shows, and Load more fetches the next page', () => {
    const onLoadMore = vi.fn()
    render(
      <BacklinksSection
        title="Linked from"
        links={sources(7)}
        hasMore
        onLoadMore={onLoadMore}
        hrefFor={(path) => `/files/${path}`}
        onOpen={() => {}}
      />,
    )

    expect(screen.getByText('7+')).toBeDefined()
    expect(screen.getAllByRole('link')).toHaveLength(7)
    expect(screen.queryByRole('button', { name: /show all/i })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Load more' }))
    expect(onLoadMore).toHaveBeenCalledOnce()
  })

  test('a page on its way keeps the Load more words and spins instead', () => {
    render(
      <BacklinksSection
        title="Linked from"
        links={sources(3)}
        hasMore
        loadingMore
        onLoadMore={() => {}}
        hrefFor={() => ''}
        onOpen={() => {}}
      />,
    )

    const more = screen.getByRole('button', { name: 'Load more' })
    expect(more).toBeDisabled()
    expect(more).toHaveAttribute('aria-busy', 'true')
  })
})
