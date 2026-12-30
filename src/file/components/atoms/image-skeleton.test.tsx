import { render } from '@testing-library/react'
import { expect, test } from 'vitest'
import { ImageSkeleton } from '@memomori-app/shade/file/components/atoms/image-skeleton'
import '../../../../.storybook/styles.css'

test.each(['block', 'flex'])(
  'the skeleton fills a %s parent, since a size container has no height of its own',
  (display) => {
    const { container } = render(
      <div style={{ display, width: 600, height: 400 }}>
        <ImageSkeleton />
      </div>,
    )

    const { width, height } = container
      .querySelector('.skeleton-bar')!
      .getBoundingClientRect()
    expect(width).toBeCloseTo(448, 0)
    expect(height).toBeCloseTo(336, 0)
  },
)
