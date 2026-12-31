import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { FindBar } from '@memomori-app/shade/core/components/organisms/find-bar'
import '../../../../.storybook/styles.css'

test('matches found before any is shown count without naming a current one', () => {
  render(
    <FindBar
      label="Find"
      progress={{ total: 3, current: -1, searching: true }}
      matches={[]}
      onSubmit={() => {}}
      onStep={() => {}}
      onPick={() => {}}
      onClose={() => {}}
    />,
  )

  expect(screen.getByText('3+ matches')).toBeTruthy()
})

test('an app that searches as you type hears every change, and Enter still steps', () => {
  const onType = vi.fn()
  const onSubmit = vi.fn()
  render(
    <FindBar
      label="Find"
      defaultQuery="fer"
      progress={null}
      matches={[]}
      onType={onType}
      onSubmit={onSubmit}
      onStep={() => {}}
      onPick={() => {}}
      onClose={() => {}}
    />,
  )
  const input = screen.getByRole('searchbox', { name: 'Find' })

  fireEvent.change(input, { target: { value: 'ferry' } })
  fireEvent.keyDown(input, { key: 'Enter', shiftKey: true })

  expect(onType).toHaveBeenCalledExactlyOnceWith('ferry')
  expect(onSubmit).toHaveBeenCalledExactlyOnceWith('ferry', true)
})

test('the bar shows the focus ring its borderless input leaves out', () => {
  render(
    <FindBar
      label="Find"
      progress={null}
      onSubmit={() => {}}
      onStep={() => {}}
      onClose={() => {}}
    />,
  )
  const input = screen.getByRole('searchbox')
  input.focus()
  expect(getComputedStyle(input.parentElement!).outlineStyle).toBe('solid')
})
