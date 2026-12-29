import type { ReactElement } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import Plus from 'lucide-react-native/icons/plus'
import { Button } from '@memomori-app/shade/native/components/atoms/button'
import { IconButton } from '@memomori-app/shade/native/components/atoms/icon-button'
import { ThemeProvider } from '@memomori-app/shade/native/state/contexts/theme-context'

const show = (element: ReactElement) =>
  render(element, { wrapper: ThemeProvider })

test('a press runs onPress', () => {
  const onPress = vi.fn()
  show(<Button onPress={onPress}>Save</Button>)
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))

  expect(onPress).toHaveBeenCalledOnce()
})

test('a pending button is busy and ignores presses', () => {
  const onPress = vi.fn()
  show(
    <Button pending onPress={onPress}>
      Save
    </Button>,
  )
  const button = screen.getByRole('button', { name: 'Save' })
  fireEvent.click(button)

  expect(button.getAttribute('aria-busy')).toBe('true')
  expect(onPress).not.toHaveBeenCalled()
})

test('an icon button is named by its label', () => {
  show(<IconButton label="New note" Icon={Plus} />)

  expect(screen.getByRole('button', { name: 'New note' })).not.toBeNull()
})
