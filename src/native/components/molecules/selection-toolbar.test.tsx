import { fireEvent, render, screen } from '@testing-library/react'
import { BackHandler } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { afterEach, expect, test, vi } from 'vitest'
import { SelectionToolbar } from '@memomori-app/shade/native/components/molecules/selection-toolbar'
import {
  copyLinkAction,
  deleteAction,
  downloadAction,
  moveAction,
} from '@memomori-app/shade/native/lib/entry-actions'
import type { MenuAction } from '@memomori-app/shade/native/lib/menu-action'
import { ThemeProvider } from '@memomori-app/shade/native/state/contexts/theme-context'

const nothing = () => {}

function show(actions: MenuAction[], onClear = nothing) {
  return render(
    <SafeAreaProvider>
      <ThemeProvider>
        <SelectionToolbar count={2} onClear={onClear} actions={actions} />
      </ThemeProvider>
    </SafeAreaProvider>,
  )
}

afterEach(() => {
  vi.restoreAllMocks()
})

test('actions that do not fit go in a menu', async () => {
  show([
    moveAction(nothing),
    downloadAction(nothing),
    copyLinkAction(nothing),
    deleteAction(nothing),
  ])
  expect(screen.getByRole('button', { name: 'Download' })).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'More actions' }))

  expect(await screen.findByRole('button', { name: 'Copy link' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Delete' })).toBeTruthy()
})

test('an action without an icon goes in the menu', () => {
  show([moveAction(nothing), { key: 'tag', label: 'Tag', onPress: nothing }])
  expect(screen.queryByRole('button', { name: 'Tag' })).toBeNull()
  expect(screen.getByRole('button', { name: 'More actions' })).toBeTruthy()
})

test("Android's back button clears the selection and goes no further", () => {
  const listen = vi.spyOn(BackHandler, 'addEventListener')
  const onClear = vi.fn()
  show([], onClear)
  const [event, handler] = listen.mock.calls[0]

  expect(event).toBe('hardwareBackPress')
  expect(handler({ type: 'hardwareBackPress', timeStamp: 0 })).toBe(true)
  expect(onClear).toHaveBeenCalledOnce()
})
