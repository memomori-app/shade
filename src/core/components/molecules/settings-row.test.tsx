import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { Switch } from '@memomori-app/shade/core/components/atoms/switch'
import { SettingsRow } from '@memomori-app/shade/core/components/molecules/settings-row'

function setup({ disabled = false } = {}) {
  const onToggle = vi.fn()
  render(
    <SettingsRow label="Vim" disabled={disabled}>
      {({ id, labelId }) => (
        <Switch
          id={id}
          aria-labelledby={labelId}
          checked={false}
          disabled={disabled}
          onCheckedChange={onToggle}
        />
      )}
    </SettingsRow>,
  )
  return onToggle
}

test('the label names the control', () => {
  setup()

  expect(screen.getByRole('switch', { name: 'Vim' })).toBeTruthy()
})

test('clicking the label toggles the switch', () => {
  const onToggle = setup()

  fireEvent.click(screen.getByText('Vim'))

  expect(onToggle).toHaveBeenCalledOnce()
})

test('clicking the label of a disabled setting does nothing', () => {
  const onToggle = setup({ disabled: true })

  fireEvent.click(screen.getByText('Vim'))

  expect(onToggle).not.toHaveBeenCalled()
})
