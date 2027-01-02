import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import {
  FileSkeleton,
  type FileSkeletonKind,
} from '@memomori-app/shade/file/components/molecules/file-skeleton'
import '../../../../test-styles.css'

const KINDS: FileSkeletonKind[] = [
  'markdown',
  'code',
  'drawing',
  'table',
  'map',
  'calendar',
  'canvas',
  'html',
  'image',
  'video',
  'audio',
  'model',
  'pdf',
  'ebook',
]

test.each(KINDS)('a loading %s says so and has a visible size', (kind) => {
  const { container } = render(
    <div style={{ display: 'flex', width: 600, height: 400 }}>
      <FileSkeleton kind={kind} />
    </div>,
  )

  expect(screen.getByRole('status', { name: 'Loading' })).toBeTruthy()
  const bar = container.querySelector('.skeleton-bar')!.getBoundingClientRect()
  expect(bar.width).toBeGreaterThan(0)
  expect(bar.height).toBeGreaterThan(0)
})

test('a file with no preview gets no skeleton, since nothing is about to show', () => {
  render(<FileSkeleton kind="unknown" />)
  expect(screen.queryByRole('status')).toBeNull()
})
