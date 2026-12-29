import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MetadataSection } from '@memomori-app/shade/markdown/components/molecules/metadata-section'

const FRONTMATTER = [
  'title: Claude Dispatch workflows',
  'date: 2026-03-27',
  'tags: [ai, claude]',
  'source: https://x.com/PawelHuryn/status/1905',
  'aliases: []',
].join('\n')

describe('MetadataSection', () => {
  it('a tag under tags searches for it, and a short list under another key does not', () => {
    const onOpenTag = vi.fn()
    render(
      <MetadataSection
        title="Metadata"
        metadata={'tags: [AI, "to read"]\nauthors: [ada]'}
        onOpenTag={onOpenTag}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'AI' }))

    expect(onOpenTag).toHaveBeenCalledWith('ai')
    expect(screen.queryByRole('button', { name: 'to read' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'ada' })).toBeNull()
  })

  it('a yes or no value searches under its key, in the words of the app', () => {
    const onSearch = vi.fn()
    render(
      <MetadataSection
        title="Metadata"
        metadata={'"a:b": true'}
        search={{ query: (key, value) => `${key}=${value}`, open: onSearch }}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Yes' }))

    expect(onSearch).toHaveBeenCalledWith('a:b=true')
  })

  it('tags are plain chips where nothing can search them', () => {
    render(<MetadataSection title="Metadata" metadata={'tags: [ai]'} />)

    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByText('ai')).toBeTruthy()
  })

  it('renders a key beside the kind of thing its value is', () => {
    render(<MetadataSection title="Metadata" metadata={FRONTMATTER} />)

    expect(screen.getByText('Claude Dispatch workflows')).toBeTruthy()
    expect(screen.getByText('Mar 27, 2026').getAttribute('title')).toBe(
      '2026-03-27',
    )
    expect(screen.getByText('ai')).toBeTruthy()
    expect(screen.getByText('claude')).toBeTruthy()

    const source = screen.getByRole('link', {
      name: 'x.com/PawelHuryn/status/1905',
    })
    expect(source.getAttribute('href')).toBe(
      'https://x.com/PawelHuryn/status/1905',
    )
    expect(source.getAttribute('target')).toBe('_blank')
  })

  it('reads a key as words rather than as its raw punctuation', () => {
    render(
      <MetadataSection
        title="Metadata"
        metadata={'word_count: 512\nread-time: 3 min'}
      />,
    )

    expect(screen.getByText('word count')).toBeTruthy()
    expect(screen.getByText('read time')).toBeTruthy()
    expect(screen.queryByText('word_count')).toBeNull()
  })

  it('shows the source of a block it cannot lay out, rather than nothing', () => {
    render(<MetadataSection title="Metadata" metadata={'title: [unclosed'} />)

    expect(screen.getByText('Metadata')).toBeTruthy()
    expect(screen.getByText('title: [unclosed')).toBeTruthy()
  })

  it('takes no room when every value is blank', () => {
    const { container } = render(
      <MetadataSection title="Metadata" metadata={'title:\ntags: []'} />,
    )

    expect(container.firstChild).toBe(null)
  })
})
