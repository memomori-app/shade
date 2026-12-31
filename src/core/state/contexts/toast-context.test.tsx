import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import {
  ToastProvider,
  type ToastContextValue,
  useToast,
} from '@memomori-app/shade/core/state/contexts/toast-context'

let controls!: ToastContextValue

function CaptureToastControls() {
  controls = useToast()
  return null
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('ToastProvider', () => {
  function setup() {
    render(
      <ToastProvider>
        <input aria-label="Note" />
        <CaptureToastControls />
      </ToastProvider>,
    )
    return (...args: Parameters<ToastContextValue['toast']>) =>
      act(() => void controls.toast(...args))
  }

  test('still expires ordinary toasts automatically', () => {
    vi.useFakeTimers()
    const show = setup()
    show('Saved')
    expect(screen.queryByText('Saved')).not.toBeNull()

    act(() => vi.advanceTimersByTime(3000))
    expect(screen.queryByText('Saved')).toBeNull()
  })

  test('an action runs once and takes its toast with it', () => {
    const onClick = vi.fn()
    const show = setup()
    show('Couldn’t save notes.md', undefined, {
      label: 'Retry',
      onClick,
    })
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))

    expect(onClick).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('Couldn’t save notes.md')).toBeNull()
  })

  test('an action that returns a promise keeps its toast up and busy until it settles', async () => {
    vi.useFakeTimers()
    let land!: () => void
    const onClick = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          land = resolve
        }),
    )
    const show = setup()
    show('Moved notes.md', 5000, { label: 'Undo', onClick })
    const undo = () => screen.getByRole('button', { name: 'Undo' })
    fireEvent.click(undo())
    fireEvent.click(undo())

    expect(undo().getAttribute('aria-busy')).toBe('true')
    expect(onClick).toHaveBeenCalledOnce()
    act(() => void vi.advanceTimersByTime(60_000))
    expect(screen.queryByText('Moved notes.md')).not.toBeNull()

    await act(async () => land())
    expect(screen.queryByText('Moved notes.md')).toBeNull()
  })

  test('an infinite duration stays up until dismissed', () => {
    vi.useFakeTimers()
    setup()

    let id = -1
    act(() => {
      id = controls.toast('Couldn’t save notes.md', Infinity)
    })
    act(() => vi.advanceTimersByTime(60_000))
    expect(screen.queryByText('Couldn’t save notes.md')).not.toBeNull()

    act(() => controls.dismissToast(id))
    expect(screen.queryByText('Couldn’t save notes.md')).toBeNull()
  })

  test('a toast that waits on an action can be dismissed without running it', () => {
    const onClick = vi.fn()
    const onClose = vi.fn()
    const show = setup()
    show(
      'A new version is available.',
      Infinity,
      {
        label: 'Reload',
        onClick,
      },
      onClose,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }))

    expect(onClick).not.toHaveBeenCalled()
    expect(onClose).toHaveBeenCalledOnce()
    expect(screen.queryByText('A new version is available.')).toBeNull()
  })

  const cardOf = (message: string) =>
    screen.getByText(message).closest<HTMLElement>('[data-toast]')!

  test('a toast waits while the pointer is on it, then uses the time it had left', () => {
    vi.useFakeTimers()
    const show = setup()
    show('Saved')

    act(() => void vi.advanceTimersByTime(2000))
    fireEvent.pointerEnter(cardOf('Saved'))
    act(() => void vi.advanceTimersByTime(60_000))
    expect(screen.queryByText('Saved')).not.toBeNull()

    fireEvent.pointerLeave(cardOf('Saved'))
    act(() => void vi.advanceTimersByTime(999))
    expect(screen.queryByText('Saved')).not.toBeNull()
    act(() => void vi.advanceTimersByTime(1))
    expect(screen.queryByText('Saved')).toBeNull()
  })

  test('F6 moves into a toast and holds it, and dismissing it returns the focus', () => {
    vi.useFakeTimers()
    const show = setup()
    const note = screen.getByLabelText('Note')
    note.focus()
    show('Couldn’t save', undefined, { label: 'Retry', onClick: () => {} })

    fireEvent.keyDown(note, { key: 'F6' })
    expect(document.activeElement?.textContent).toBe('Retry')
    act(() => void vi.advanceTimersByTime(60_000))
    expect(screen.queryByText('Couldn’t save')).not.toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(document.activeElement).toBe(note)
  })

  test('F6 steps through every toast and then back to where it started', () => {
    const show = setup()
    const note = screen.getByLabelText('Note')
    note.focus()
    show('First')
    show('Second')
    const step = () => {
      fireEvent.keyDown(document.activeElement!, { key: 'F6' })
      return document.activeElement
    }

    expect(step()).toBe(cardOf('Second'))
    expect(step()).toBe(cardOf('First'))
    expect(step()).toBe(note)
  })

  test('repeating a message replaces its toast', () => {
    const show = setup()
    show('Link copied')
    show('Link copied')

    expect(screen.getAllByText('Link copied')).toHaveLength(1)
  })

  test('a toast that another replaces is closed', () => {
    const onClose = vi.fn()
    const show = setup()
    show(
      { message: 'Moved notes.md', key: 'undo' },
      Infinity,
      undefined,
      onClose,
    )
    show({ message: 'Moved trip.md', key: 'undo' }, Infinity)

    expect(onClose).toHaveBeenCalledOnce()
  })

  test('dismissing one of several toasts lets the others run out', () => {
    vi.useFakeTimers()
    const show = setup()
    const undo = { label: 'Undo', onClick: () => {} }
    for (const name of ['a', 'b', 'c']) show(`Moved ${name}`, 3000, undo)

    fireEvent.click(screen.getAllByRole('button', { name: 'Dismiss' })[0])
    act(() => void vi.advanceTimersByTime(3000))

    expect(screen.queryByText(/^Moved/)).toBeNull()
  })

  test('a toast with the key of another takes its place', () => {
    const show = setup()
    const undo = { label: 'Undo', onClick: () => {} }
    show('Link copied')
    show({ message: 'Moved notes.md', key: 'undo' }, undefined, undo)
    show({ message: 'Moved trip.md', key: 'undo' }, undefined, undo)

    expect(screen.queryByText('Moved notes.md')).toBeNull()
    expect(screen.getByText('Moved trip.md')).not.toBeNull()
    expect(screen.getByText('Link copied')).not.toBeNull()
  })

  test('a long message stays long enough to read', () => {
    vi.useFakeTimers()
    const show = setup()
    const long = 'Check your connection and try again. '.repeat(3).trim()
    show(long)

    act(() => void vi.advanceTimersByTime(7000))
    expect(screen.queryByText(long)).not.toBeNull()
    act(() => void vi.advanceTimersByTime(3000))
    expect(screen.queryByText(long)).toBeNull()
  })

  test('a message with a description shows both and can be dismissed', () => {
    const show = setup()
    show({ message: 'Couldn’t move notes.md', description: 'You’re offline.' })
    expect(screen.getByText('You’re offline.')).not.toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(screen.queryByText('Couldn’t move notes.md')).toBeNull()
  })

  test('the same message for a different reason is a new toast', () => {
    const show = setup()
    show({ message: 'Couldn’t move notes.md', description: 'You’re offline.' })
    show({ message: 'Couldn’t move notes.md', description: 'It was deleted.' })

    expect(screen.getAllByText('Couldn’t move notes.md')).toHaveLength(2)
  })

  test('only the newest five toasts show', () => {
    const show = setup()
    for (let i = 1; i <= 6; i++) show(`Toast ${i}`)

    expect(
      screen.getAllByText(/^Toast/).filter((card) => card.checkVisibility()),
    ).toHaveLength(5)
    expect(screen.getByText('Toast 1').checkVisibility()).toBe(false)
  })

  test('a toast pushed out by newer ones still runs out on time', () => {
    vi.useFakeTimers()
    const onClose = vi.fn()
    const show = setup()
    show('Toast 1', undefined, undefined, onClose)
    for (let i = 2; i <= 6; i++) show(`Toast ${i}`)

    act(() => void vi.advanceTimersByTime(3000))

    expect(screen.queryByText(/^Toast/)).toBeNull()
    expect(onClose).toHaveBeenCalledOnce()
  })

  test('a toast that holds the focus stays when newer ones arrive', () => {
    const show = setup()
    const note = screen.getByLabelText('Note')
    note.focus()
    show('Toast 1')
    fireEvent.keyDown(note, { key: 'F6' })
    for (let i = 2; i <= 6; i++) show(`Toast ${i}`)

    expect(document.activeElement).toBe(cardOf('Toast 1'))
    expect(cardOf('Toast 1').checkVisibility()).toBe(true)
  })
})
