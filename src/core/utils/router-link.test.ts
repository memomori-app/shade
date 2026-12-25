import { describe, expect, test, vi } from 'vitest'
import { routerLinkClick } from '@memomori-app/shade/core/utils/router-link'

function clickEvent(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    button: 0,
    preventDefault: vi.fn(),
    ...overrides,
  }
}

describe('routerLinkClick', () => {
  test('a plain left click is handed to the router', () => {
    const open = vi.fn()
    const event = clickEvent()

    routerLinkClick(open)(event)

    expect(event.preventDefault).toHaveBeenCalled()
    expect(open).toHaveBeenCalledTimes(1)
  })

  test.each([
    ['meta', { metaKey: true }],
    ['ctrl', { ctrlKey: true }],
    ['shift', { shiftKey: true }],
    ['middle button', { button: 1 }],
  ])('%s leaves the href to the browser', (_label, overrides) => {
    const open = vi.fn()
    const event = clickEvent(overrides)

    routerLinkClick(open)(event)

    expect(event.preventDefault).not.toHaveBeenCalled()
    expect(open).not.toHaveBeenCalled()
  })

  test('a link with nothing to open still swallows the navigation', () => {
    const event = clickEvent()

    routerLinkClick()(event)

    expect(event.preventDefault).toHaveBeenCalled()
  })
})
