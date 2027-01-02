import { describe, expect, test } from 'vitest'
import { render } from '@testing-library/react'
import '../../../../test-styles.css'
import { DocumentSkeleton } from '@memomori-app/shade/core/components/atoms/document-skeleton'

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(resolve))
}

async function fadeStart(root: Element) {
  const fade = root
    .getAnimations({ subtree: true })
    .find(
      (animation) =>
        animation instanceof CSSAnimation &&
        animation.animationName === 'skeleton-enter',
    )!
  while (fade.startTime === null) await nextFrame()
  return Number(fade.startTime) + fade.effect!.getTiming().delay!
}

describe('DocumentSkeleton', () => {
  test('a skeleton that takes over from another keeps its fade, so the swap does not blink', async () => {
    const { container, rerender } = render(<DocumentSkeleton key="suspense" />)
    const shownAt = await fadeStart(container)
    for (let frame = 0; frame < 6; frame++) await nextFrame()

    rerender(<DocumentSkeleton key="editor" variant="code" />)

    expect(Math.abs((await fadeStart(container)) - shownAt)).toBeLessThan(50)
  })
})
