import { useState } from 'react'
import { Star } from 'lucide-react'
import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@memomori-app/shade/core/components/atoms/dialog'
import { Popover } from '@memomori-app/shade/core/components/atoms/popover'
import { Sheet } from '@memomori-app/shade/core/components/atoms/sheet'
import { Select } from '@memomori-app/shade/core/components/atoms/select'
import { createPageShortcut } from '@memomori-app/shade/core/hooks/use-page-shortcut'
import { ActionMenu } from '@memomori-app/shade/core/components/molecules/action-menu'
import { FloatingMenu } from '@memomori-app/shade/core/components/molecules/floating-menu'
import { SearchPalette } from '@memomori-app/shade/core/components/molecules/search-palette'

import '../../../../test-styles.css'

const watchers: EventTarget[] = []

class FakeCloseWatcher extends EventTarget {
  constructor() {
    super()
    watchers.push(this)
  }

  destroy() {
    const index = watchers.indexOf(this)
    if (index !== -1) watchers.splice(index, 1)
  }
}

function pressBack() {
  const top = watchers.pop()
  if (!top) return false
  act(() => void top.dispatchEvent(new Event('close')))
  return true
}

const android = vi.fn(() => 'Mozilla/5.0 (Linux; Android 16) Chrome/150')

beforeEach(() => {
  vi.stubGlobal('CloseWatcher', FakeCloseWatcher)
  vi.spyOn(navigator, 'userAgent', 'get').mockImplementation(android)
})

afterEach(() => {
  cleanup()
  watchers.length = 0
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const actions = [{ key: 'star', label: 'Star', icon: null, onClick: () => {} }]

const overlays = {
  dialog: (open: boolean, setOpen: (open: boolean) => void) => (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogTitle>Inside</DialogTitle>
      </DialogContent>
    </Dialog>
  ),
  sheet: (open: boolean, setOpen: (open: boolean) => void) => (
    <Sheet side="left" open={open} onOpenChange={setOpen}>
      Inside
    </Sheet>
  ),
  popover: (open: boolean, setOpen: (open: boolean) => void) =>
    open && (
      <Popover
        label="Size"
        position={{ x: 10, y: 10 }}
        onClose={() => setOpen(false)}
      >
        Inside
      </Popover>
    ),
  'search palette': (open: boolean, setOpen: (open: boolean) => void) => (
    <SearchPalette open={open} onClose={() => setOpen(false)}>
      Inside
    </SearchPalette>
  ),
  'floating menu': (open: boolean, setOpen: (open: boolean) => void) => (
    <FloatingMenu
      label="New"
      icon={null}
      open={open}
      onOpenChange={setOpen}
      actions={[{ label: 'Inside', icon: Star, onClick: () => {} }]}
    />
  ),
} as const

function Overlay({ kind }: { kind: keyof typeof overlays }) {
  const [open, setOpen] = useState(true)
  return overlays[kind](open, setOpen)
}

test.each(Object.keys(overlays) as (keyof typeof overlays)[])(
  'Back closes a %s and then leaves the page alone',
  async (kind) => {
    render(<Overlay kind={kind} />)
    await screen.findByText('Inside')
    await waitFor(() => expect(watchers).toHaveLength(1))

    expect(pressBack()).toBe(true)
    await waitFor(() => {
      expect(screen.queryByText('Inside')).toBeNull()
      expect(watchers).toHaveLength(0)
    })
  },
)

test('Back closes a menu before the dialog it is in', async () => {
  render(
    <Dialog defaultOpen>
      <DialogContent>
        <DialogTitle>Notes</DialogTitle>
        <ActionMenu
          trigger={<button type="button" />}
          triggerContent="More"
          actions={actions}
        />
      </DialogContent>
    </Dialog>,
  )
  act(() => screen.getByRole('button', { name: 'More' }).click())
  await screen.findByRole('menuitem', { name: 'Star' })

  pressBack()
  await waitFor(() => expect(screen.queryByRole('menuitem')).toBeNull())
  expect(screen.getByRole('dialog')).toBeTruthy()

  pressBack()
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
})

test('Back asks again when what it closes stays open', async () => {
  const onOpenChange = vi.fn()
  render(
    <Sheet side="left" open onOpenChange={onOpenChange}>
      Inside
    </Sheet>,
  )
  await waitFor(() => expect(watchers).toHaveLength(1))
  pressBack()
  expect(pressBack()).toBe(true)
  expect(onOpenChange).toHaveBeenCalledTimes(2)
})

test('Back closes a select and leaves the Escape of the page alone', async () => {
  const clearSelection = vi.fn()
  const usePageShortcut = createPageShortcut(
    ({ key }, id: string) => key === id,
  )
  function Page() {
    usePageShortcut('Escape', clearSelection)
    return (
      <Select
        aria-label="Plant"
        value="fern"
        options={[{ value: 'fern', label: 'Fern' }]}
        onValueChange={() => {}}
      />
    )
  }
  render(<Page />)
  await userEvent.click(screen.getByRole('combobox', { name: 'Plant' }))
  await waitFor(() => expect(watchers).toHaveLength(1))

  pressBack()
  await waitFor(() => expect(watchers).toHaveLength(0))
  expect(clearSelection).not.toHaveBeenCalled()

  await userEvent.keyboard('{Escape}')
  expect(clearSelection).toHaveBeenCalledOnce()
})
