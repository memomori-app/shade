import { describe, test, expect } from 'vitest'
import { render } from '@testing-library/react'
import { FileIcon } from '@memomori-app/shade/file/components/atoms/file-icon'

function iconClass(extension: string) {
  const { container } = render(<FileIcon extension={extension} size={16} />)
  return container.querySelector('svg')?.getAttribute('class') ?? ''
}

describe('FileIcon', () => {
  test.each([
    ['.md', 'lucide-notepad-text'],
    ['.excalidraw', 'lucide-component'],
    ['.png', 'lucide-image'],
    ['.json', 'lucide-file-braces'],
    ['.csv', 'lucide-table'],
    ['.tsv', 'lucide-table'],
    ['.geojson', 'lucide-map'],
    ['.mp4', 'lucide-film'],
    ['.epub', 'lucide-book'],
    ['.azw3', 'lucide-book'],
    ['.cbz', 'lucide-book'],
  ])('%s renders %s', (extension, expected) => {
    expect(iconClass(extension)).toContain(expected)
  })

  test('matches extensions case-insensitively', () => {
    expect(iconClass('.PDF')).toContain('lucide-file-text')
  })

  test.each(['.unknownext', ''])(
    '%j falls back to a plain file icon',
    (extension) => {
      const className = iconClass(extension)
      expect(className).toMatch(/\blucide-file\b/)
      expect(className).not.toMatch(/lucide-file-/)
    },
  )
})
