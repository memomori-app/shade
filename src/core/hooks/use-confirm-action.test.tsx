import { act, renderHook } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { useConfirmAction } from '@memomori-app/shade/core/hooks/use-confirm-action'

function deferred() {
  let resolve!: () => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<void>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

describe('useConfirmAction', () => {
  test('opens on ask and closes without acting on close', () => {
    const action = vi.fn()
    const { result } = renderHook(() => useConfirmAction<string>(action))

    expect(result.current.dialog.open).toBe(false)
    act(() => result.current.ask('phone'))
    expect(result.current.dialog.open).toBe(true)
    expect(result.current.target).toBe('phone')

    act(() => result.current.dialog.onClose())
    expect(result.current.dialog.open).toBe(false)
    expect(result.current.target).toBeUndefined()
    expect(action).not.toHaveBeenCalled()
  })

  test('acts on the asked target, pending until it settles, then closes', async () => {
    const op = deferred()
    const action = vi.fn(() => op.promise)
    const { result } = renderHook(() => useConfirmAction<string>(action))

    act(() => result.current.ask('phone'))
    let confirmed!: Promise<void>
    act(() => {
      confirmed = result.current.dialog.onConfirm()
    })
    expect(action).toHaveBeenCalledWith('phone')
    expect(result.current.dialog.pending).toBe(true)
    expect(result.current.dialog.open).toBe(true)

    await act(async () => {
      op.resolve()
      await confirmed
    })
    expect(result.current.dialog.pending).toBe(false)
    expect(result.current.dialog.open).toBe(false)
  })

  test('stays open on the same target when the action fails', async () => {
    const { result } = renderHook(() =>
      useConfirmAction<string>(() => Promise.reject(new Error('boom'))),
    )

    act(() => result.current.ask('phone'))
    await act(async () => {
      await result.current.dialog.onConfirm()
    })

    expect(result.current.dialog.open).toBe(true)
    expect(result.current.dialog.pending).toBe(false)
    expect(result.current.target).toBe('phone')
  })

  test('a second confirm while the first runs acts once', async () => {
    const op = deferred()
    const action = vi.fn(() => op.promise)
    const { result } = renderHook(() => useConfirmAction<string>(action))
    act(() => result.current.ask('phone'))

    act(() => void result.current.dialog.onConfirm())
    act(() => void result.current.dialog.onConfirm())

    expect(action).toHaveBeenCalledOnce()
    await act(async () => op.resolve())
  })

  test('the first answer does not close a dialog reopened for another target', async () => {
    const op = deferred()
    const { result } = renderHook(() =>
      useConfirmAction<string>(() => op.promise),
    )
    act(() => result.current.ask('phone'))
    act(() => void result.current.dialog.onConfirm())
    act(() => result.current.dialog.onClose())
    act(() => result.current.ask('laptop'))

    await act(async () => op.resolve())

    expect(result.current.dialog.open).toBe(true)
    expect(result.current.dialog.pending).toBe(false)
    expect(result.current.target).toBe('laptop')
  })

  test('confirms an action that takes no target', async () => {
    const action = vi.fn()
    const { result } = renderHook(() => useConfirmAction<void>(action))

    act(() => result.current.ask())
    expect(result.current.dialog.open).toBe(true)
    await act(async () => {
      await result.current.dialog.onConfirm()
    })

    expect(action).toHaveBeenCalledOnce()
    expect(result.current.dialog.open).toBe(false)
  })
})
