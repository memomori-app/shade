import { useState, type ReactNode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import '../../../../.storybook/styles.css'
import { describe, expect, onTestFinished, test, vi } from 'vitest'
import { Slideshow } from '@memomori-app/shade/core/components/organisms/slideshow'

function show(slides: ReactNode[], start = 0) {
  const onClose = vi.fn()
  function Harness() {
    const [index, setIndex] = useState(start)
    return (
      <Slideshow
        label="Plan"
        slides={slides}
        index={index}
        onIndexChange={setIndex}
        onClose={onClose}
      />
    )
  }
  render(<Harness />)
  return { onClose }
}

const shown = () => screen.getAllByRole('group').find((slide) => !slide.inert)!
const current = () => shown().getAttribute('aria-label')
const press = (
  key: string,
  init = {},
  target: Element = screen.getByRole('dialog'),
) => fireEvent.keyDown(target, { key, ...init })

describe('Slideshow', () => {
  test('arrows, Space and the keys of a clicker move between slides, and stop at the ends', () => {
    show(['a', 'b', 'c'])
    press('ArrowLeft')
    expect(current()).toBe('1 of 3')
    press('PageDown')
    expect(current()).toBe('2 of 3')
    press(' ')
    expect(current()).toBe('3 of 3')
    press('ArrowRight')
    expect(current()).toBe('3 of 3')
    press(' ', { shiftKey: true })
    press('PageUp')
    expect(current()).toBe('1 of 3')
    press('End')
    expect(current()).toBe('3 of 3')
  })

  test('Escape closes it', () => {
    const { onClose } = show(['a'])
    press('Escape')
    expect(onClose).toHaveBeenCalledOnce()
  })

  test('a video in a slide can fill the screen without closing the slides', async () => {
    let filling: Element | null = null
    const fill = (element: Element | null) => {
      filling = element
      document.dispatchEvent(new Event('fullscreenchange'))
    }
    const root = document.documentElement
    vi.spyOn(document, 'fullscreenElement', 'get').mockImplementation(
      () => filling,
    )
    vi.spyOn(root, 'requestFullscreen').mockImplementation(async () =>
      fill(root),
    )
    vi.spyOn(document, 'exitFullscreen').mockResolvedValue()
    onTestFinished(() => {
      vi.restoreAllMocks()
    })
    const { onClose } = show([<video key="a" />])
    await vi.waitFor(() => expect(filling).toBe(root))

    fill(document.querySelector('video'))
    fill(root)
    expect(onClose).not.toHaveBeenCalled()
    fill(null)
    expect(onClose).toHaveBeenCalledOnce()
  })

  test('Space on a button inside a slide presses the button and keeps the slide', () => {
    show([<button key="a">Copy</button>, 'b'])
    press(' ', {}, screen.getByRole('button', { name: 'Copy' }))
    expect(current()).toBe('1 of 2')
  })

  test('going back takes the slide left behind off the page, so its video stops', () => {
    show([<p key="a">one</p>, <p key="b">two</p>], 1)
    press('ArrowLeft')
    expect(screen.getByText('one')).toBeTruthy()
    expect(screen.queryByText('two')).toBeNull()
  })

  test('a slide too tall for the screen shrinks to fit', () => {
    show([<div key="a" style={{ height: 420 }} />])
    const slide = shown()
    expect(slide.scrollHeight).toBe(slide.clientHeight)
    const zoom = Number((slide.firstElementChild as HTMLElement).style.zoom)
    expect(zoom).toBeGreaterThan(1)
    expect(zoom).toBeLessThan(innerHeight / 450)
  })

  test('ArrowDown reads to the end of a slide that scrolls before it moves on', () => {
    show([<div key="a" style={{ height: 2000 }} />, 'b'])
    const slide = shown()
    press('ArrowDown')
    expect(current()).toBe('1 of 2')
    expect(slide.scrollTop).toBeGreaterThan(0)
    slide.scrollTop = slide.scrollHeight
    press('ArrowDown')
    expect(current()).toBe('2 of 2')
  })
})
