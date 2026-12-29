import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { useSearchShortcut } from '@memomori-app/shade/core/hooks/use-search-shortcut'

const isSearch = (event: KeyboardEvent) =>
  event.key === 'p' && (event.metaKey || event.ctrlKey)

afterEach(() => {
  document.body.innerHTML = ''
})

function press(
  modifiers: KeyboardEventInit = {},
  target: EventTarget = document,
) {
  const event = new KeyboardEvent('keydown', {
    key: 'p',
    bubbles: true,
    cancelable: true,
    ...modifiers,
  })
  act(() => {
    target.dispatchEvent(event)
  })
  return event
}

describe('useSearchShortcut', () => {
  test('Cmd+P and Ctrl+P open search, an unmodified p does not', () => {
    const onOpen = vi.fn()
    renderHook(() => useSearchShortcut(isSearch, onOpen))

    press()
    expect(onOpen).not.toHaveBeenCalled()

    press({ metaKey: true })
    press({ ctrlKey: true })
    expect(onOpen).toHaveBeenCalledTimes(2)
  })

  test('the editor hands Ctrl+P to search before Vim can read it as a motion', () => {
    const onOpen = vi.fn()
    renderHook(() => useSearchShortcut(isSearch, onOpen))
    document.body.innerHTML =
      '<div class="cm-editor"><div contenteditable="true"></div></div>'
    const content = document.querySelector('[contenteditable]')!
    const vimSaw = vi.fn((event: Event) => event.defaultPrevented)
    content.addEventListener('keydown', vimSaw)

    press({ ctrlKey: true }, content)

    expect(onOpen).toHaveBeenCalledTimes(1)
    expect(vimSaw).toHaveReturnedWith(true)
  })

  test('with a dialog open Ctrl+P neither opens search nor prints', () => {
    const onOpen = vi.fn()
    renderHook(() => useSearchShortcut(isSearch, onOpen))
    document.body.innerHTML = '<div role="dialog"><input /></div>'

    const event = press({ ctrlKey: true }, document.querySelector('input')!)

    expect(onOpen).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(true)
  })

  test('unbinds on unmount', () => {
    const onOpen = vi.fn()
    const { unmount } = renderHook(() => useSearchShortcut(isSearch, onOpen))
    unmount()

    press({ metaKey: true })
    expect(onOpen).not.toHaveBeenCalled()
  })
})
