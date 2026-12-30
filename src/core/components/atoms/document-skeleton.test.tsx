import { describe, expect, test } from 'vitest'
import { render } from '@testing-library/react'
import '../../../../.storybook/styles.css'
import { DocumentSkeleton } from '@memomori-app/shade/core/components/atoms/document-skeleton'

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(resolve))
}

function animations(root: Element, name: string) {
  return root
    .getAnimations({ subtree: true })
    .filter(
      (animation): animation is CSSAnimation =>
        animation instanceof CSSAnimation && animation.animationName === name,
    )
}

describe('DocumentSkeleton', () => {
  test('every skeleton shimmers in step, however late it mounts', () => {
    const { container } = render(<DocumentSkeleton />)

    const shimmers = animations(container, 'skeleton-shimmer')
    expect(shimmers.length).toBeGreaterThan(0)
    for (const shimmer of shimmers) expect(shimmer.startTime).toBe(0)
  })

  test('a skeleton that takes over from another keeps its fade, so the swap does not blink', async () => {
    const { container, rerender } = render(<DocumentSkeleton key="suspense" />)
    const [first] = animations(container, 'skeleton-enter')
    const startedAt = first.startTime
    await nextFrame()
    await nextFrame()
    expect(document.timeline.currentTime).not.toBe(startedAt)

    rerender(<DocumentSkeleton key="editor" variant="code" />)

    const [next] = animations(container, 'skeleton-enter')
    expect(next).not.toBe(first)
    expect(Number(next.startTime)).toBeCloseTo(Number(startedAt))
  })
})
