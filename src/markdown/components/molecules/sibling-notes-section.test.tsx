import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { SiblingNotesSection } from '@memomori-app/shade/markdown/components/molecules/sibling-notes-section'

function notes(count: number) {
  return Array.from({ length: count }, (_, i) => `daily/${i}.md`)
}

function setup(paths: readonly string[], activePath: string) {
  return render(
    <SiblingNotesSection
      title="Also here"
      paths={paths}
      activePath={activePath}
      hrefFor={(path) => `/files/${path}`}
      onOpen={() => {}}
    />,
  )
}

describe('SiblingNotesSection', () => {
  test('nothing renders when the note is alone in its folder', () => {
    const { container } = setup(['daily/0.md'], 'daily/0.md')
    expect(container.innerHTML).toBe('')
  })

  test('a long folder lists every note', () => {
    setup(notes(30), 'daily/25.md')

    expect(screen.getAllByRole('link')).toHaveLength(30)
    expect(screen.queryByRole('button', { name: /show all/i })).toBeNull()
  })
})
