import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { Switch } from '@memomori-app/shade/native/components/atoms/switch'
import { ThemeProvider } from '@memomori-app/shade/native/state/contexts/theme-context'

test('a press asks for the other state', () => {
  const onCheckedChange = vi.fn()
  render(
    <ThemeProvider>
      <Switch aria-label="Sound" checked onCheckedChange={onCheckedChange} />
    </ThemeProvider>,
  )
  const control = screen.getByRole('switch', { name: 'Sound' })
  fireEvent.click(control)

  expect(control.getAttribute('aria-checked')).toBe('true')
  expect(onCheckedChange).toHaveBeenCalledWith(false)
})
