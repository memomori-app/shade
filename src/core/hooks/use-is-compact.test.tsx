import { render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'
import '../../../.storybook/styles.css'

afterEach(() => page.viewport(1280, 720))

function Layout() {
  return (
    <>
      <p>{useIsCompact() ? 'compact' : 'full'}</p>
      <p className="lg:hidden">below lg</p>
      <p className="max-lg:hidden">from lg</p>
    </>
  )
}

const shown = (text: string) =>
  screen.getByText(text).getBoundingClientRect().height > 0

test.each([
  ['an upright iPad mini', 744, 1133, 'full'],
  ['a pixel less', 743, 1133, 'compact'],
  ['a phone on its side', 932, 430, 'compact'],
  ['a tablet on its side with the keyboard open', 1180, 430, 'full'],
])(
  '%s: the hook and the lg classes agree',
  async (_, width, height, layout) => {
    await page.viewport(width, height)
    render(<Layout />)

    expect(await screen.findByText(layout)).toBeTruthy()
    expect(shown('below lg')).toBe(layout === 'compact')
    expect(shown('from lg')).toBe(layout === 'full')
  },
)
