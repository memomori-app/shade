import { describe, expect, test } from 'vitest'
import { render } from '@testing-library/react'
import '../../../../.storybook/styles.css'
import { DocumentSkeleton } from '@memomori-app/shade/core/components/atoms/document-skeleton'

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(resolve))
}

function fadeStart(root: Element) {
  const fade = root
    .getAnimations({ subtree: true })
    .find(
      (animation) =>
        animation instanceof CSSAnimation &&
        animation.animationName === 'skeleton-enter',
    )!
  const now = Number(document.timeline.currentTime)
  return Number(fade.startTime ?? now) + fade.effect!.getTiming().delay!
}

describe('DocumentSkeleton', () => {
  test('a skeleton that takes over from another keeps its fade, so the swap does not blink', async () => {
    const { container, rerender } = render(<DocumentSkeleton key="suspense" />)
    const shownAt = fadeStart(container)
    await nextFrame()
    await nextFrame()

    rerender(<DocumentSkeleton key="editor" variant="code" />)
    await nextFrame()

    expect(Math.abs(fadeStart(container) - shownAt)).toBeLessThan(50)
  })
})
