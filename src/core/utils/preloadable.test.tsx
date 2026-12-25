import { render, screen } from '@testing-library/react'
import { Component as ReactComponent, Suspense, type ReactNode } from 'react'
import { expect, test, vi } from 'vitest'
import { preloadable } from '@memomori-app/shade/core/utils/preloadable'

function Greeting({ name }: { name: string }) {
  return <p>hello {name}</p>
}

class Boundary extends ReactComponent<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  render = () => (this.state.failed ? <p>failed</p> : this.props.children)
}

test('a preloaded component renders on the first pass, without suspending', async () => {
  const { Component, preload } = preloadable(() => Promise.resolve(Greeting))
  await preload()

  render(
    <Suspense fallback={<p>loading</p>}>
      <Component name="sakura" />
    </Suspense>,
  )

  expect(screen.getByText('hello sakura')).toBeTruthy()
})

test('a component whose first load drops still mounts', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const load = vi
    .fn<() => Promise<typeof Greeting>>()
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValue(Greeting)
  const { Component } = preloadable(load)

  render(
    <Boundary>
      <Suspense>
        <Component name="sakura" />
      </Suspense>
    </Boundary>,
  )

  expect(await screen.findByText('hello sakura')).toBeTruthy()
  vi.mocked(console.error).mockRestore()
})

test('a component that keeps failing to load shows the error instead of trying forever', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const load = vi
    .fn<() => Promise<typeof Greeting>>()
    .mockRejectedValue(new Error('offline'))
  const { Component } = preloadable(load)

  render(
    <Boundary>
      <Suspense>
        <Component name="sakura" />
      </Suspense>
    </Boundary>,
  )

  await screen.findByText('failed')
  expect(load.mock.calls.length).toBeLessThan(5)
  vi.mocked(console.error).mockRestore()
})

test('a failed load can be retried, so one dropped request does not break the dialog for good', async () => {
  const load = vi
    .fn<() => Promise<typeof Greeting>>()
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValue(Greeting)
  const { preload } = preloadable(load)

  await expect(preload()).rejects.toThrow('offline')
  await expect(preload()).resolves.toBe(Greeting)
  expect(load).toHaveBeenCalledTimes(2)
})
