import { act, cleanup, fireEvent, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import {
  createPageShortcut,
  shortcutRank,
} from '@memomori-app/shade/core/hooks/use-page-shortcut'
import { sampleShortcuts } from '@memomori-app/shade/core/test-fixtures/shortcuts'

const usePageShortcut = createPageShortcut(sampleShortcuts.matchesShortcut)

afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
})

function pressDelete(target: EventTarget = document, key = 'Delete') {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  })
  act(() => {
    target.dispatchEvent(event)
  })
  return event
}

describe('usePageShortcut', () => {
  test('Delete runs the batch action and claims the key', () => {
    const onDelete = vi.fn()
    renderHook(() => usePageShortcut('delete', onDelete))

    const event = pressDelete()
    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(event.defaultPrevented).toBe(true)
  })

  test('Backspace runs it too, since Mac laptops have no Delete key', () => {
    const onDelete = vi.fn()
    renderHook(() => usePageShortcut('delete', onDelete))

    const event = pressDelete(document, 'Backspace')
    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(event.defaultPrevented).toBe(true)
  })

  test('Backspace while typing stays a plain Backspace', () => {
    const onDelete = vi.fn()
    renderHook(() => usePageShortcut('delete', onDelete))
    const input = document.createElement('input')
    document.body.append(input)

    const event = pressDelete(input, 'Backspace')
    expect(onDelete).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(false)
  })

  test('Delete while typing in the inline rename field stays a plain Delete', () => {
    const onDelete = vi.fn()
    renderHook(() => usePageShortcut('delete', onDelete))
    const input = document.createElement('input')
    document.body.append(input)

    const event = pressDelete(input)
    expect(onDelete).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(false)
  })

  test('Delete while a dialog is open stays a plain Delete', () => {
    const onDelete = vi.fn()
    renderHook(() => usePageShortcut('delete', onDelete))
    const dialog = document.createElement('div')
    dialog.setAttribute('role', 'dialog')
    document.body.append(dialog)

    pressDelete(document.body)
    expect(onDelete).not.toHaveBeenCalled()
  })

  test('Delete while a menu is open stays with the menu', () => {
    const onDelete = vi.fn()
    renderHook(() => usePageShortcut('delete', onDelete))
    const menu = document.createElement('div')
    menu.setAttribute('role', 'menu')
    document.body.append(menu)

    pressDelete(document.body)
    expect(onDelete).not.toHaveBeenCalled()
  })

  test('? opens help although Shift is held to type it', () => {
    const onHelp = vi.fn()
    renderHook(() => usePageShortcut('help', onHelp))

    act(() => {
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: '?', shiftKey: true }),
      )
    })
    expect(onHelp).toHaveBeenCalledTimes(1)
  })

  test('a Delete something else already handled is left alone', () => {
    const onDelete = vi.fn()
    renderHook(() => usePageShortcut('delete', onDelete))
    const event = new KeyboardEvent('keydown', {
      key: 'Delete',
      bubbles: true,
      cancelable: true,
    })
    event.preventDefault()

    act(() => {
      document.dispatchEvent(event)
    })
    expect(onDelete).not.toHaveBeenCalled()
  })

  test('runs the latest handler, not the one from mount', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = renderHook(
      ({ onDelete }: { onDelete: () => void }) =>
        usePageShortcut('delete', onDelete),
      { initialProps: { onDelete: first } },
    )

    rerender({ onDelete: second })
    pressDelete()
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  test('stops listening once unmounted', () => {
    const onDelete = vi.fn()
    const { unmount } = renderHook(() => usePageShortcut('delete', onDelete))
    unmount()

    pressDelete()
    expect(onDelete).not.toHaveBeenCalled()
  })

  test('one Escape dismisses only what appeared last', () => {
    const clearSelection = vi.fn()
    const closePreview = vi.fn()
    renderHook(() => usePageShortcut('dismiss', clearSelection))
    renderHook(() => usePageShortcut('dismiss', closePreview))

    pressDelete(document, 'Escape')
    expect(closePreview).toHaveBeenCalledTimes(1)
    expect(clearSelection).not.toHaveBeenCalled()
  })

  test('Escape closes an open menu, then the preview, then the selection, whatever order they mounted in', () => {
    const closeMenu = vi.fn()
    const closePreview = vi.fn()
    const clearSelection = vi.fn()
    const menu = renderHook(() =>
      usePageShortcut('dismiss', closeMenu, shortcutRank.menu),
    )
    const preview = renderHook(() => usePageShortcut('dismiss', closePreview))
    renderHook(() =>
      usePageShortcut('dismiss', clearSelection, shortcutRank.selection),
    )

    pressDelete(document, 'Escape')
    expect(closeMenu).toHaveBeenCalledTimes(1)
    menu.unmount()

    pressDelete(document, 'Escape')
    expect(closePreview).toHaveBeenCalledTimes(1)
    preview.unmount()

    pressDelete(document, 'Escape')
    expect(clearSelection).toHaveBeenCalledTimes(1)
    expect(closeMenu).toHaveBeenCalledTimes(1)
    expect(closePreview).toHaveBeenCalledTimes(1)
  })

  test('a layer with nothing to dismiss leaves Escape to the one below', () => {
    const clearSelection = vi.fn()
    renderHook(() => usePageShortcut('dismiss', clearSelection))
    const { rerender } = renderHook(
      ({ close }: { close?: () => void }) => usePageShortcut('dismiss', close),
      { initialProps: { close: undefined as (() => void) | undefined } },
    )
    const close = vi.fn()

    pressDelete(document, 'Escape')
    expect(clearSelection).toHaveBeenCalledTimes(1)

    rerender({ close })
    pressDelete(document, 'Escape')
    expect(close).toHaveBeenCalledTimes(1)
    expect(clearSelection).toHaveBeenCalledTimes(1)
  })

  test('Mod+A while a dialog is open selects its text, not the listing', () => {
    const onSelectAll = vi.fn()
    renderHook(() => usePageShortcut('selectAll', onSelectAll))
    const dialog = document.createElement('div')
    dialog.setAttribute('role', 'dialog')
    document.body.append(dialog)

    const event = new KeyboardEvent('keydown', {
      key: 'a',
      metaKey: true,
      bubbles: true,
      cancelable: true,
    })
    act(() => {
      dialog.dispatchEvent(event)
    })
    expect(onSelectAll).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(false)
  })

  test('a shortcut with an element also runs from the fields inside it', () => {
    const find = vi.fn()
    const table = document.createElement('div')
    const inside = table.appendChild(document.createElement('input'))
    const outside = document.createElement('input')
    document.body.append(table, outside)
    const within = { current: table }
    renderHook(() => usePageShortcut('selectAll', find, undefined, within))
    const press = (target: Element) =>
      fireEvent.keyDown(target, { key: 'a', metaKey: true })

    press(outside)
    expect(find).not.toHaveBeenCalled()
    press(inside)
    expect(find).toHaveBeenCalledOnce()
  })
})
