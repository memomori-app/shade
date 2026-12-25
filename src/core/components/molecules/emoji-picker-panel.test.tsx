import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { EmojiPickerPanel } from '@memomori-app/shade/core/components/molecules/emoji-picker-panel'

test('the emoji picker loads its emoji from our own origin, not a CDN', async () => {
  localStorage.clear()
  sessionStorage.clear()
  const fetched = vi.spyOn(window, 'fetch')
  const onSelect = vi.fn()
  render(
    <EmojiPickerPanel
      position={{ x: 0, y: 0 }}
      onSelect={onSelect}
      onClose={() => {}}
    />,
  )

  fireEvent.click(
    await screen.findByRole(
      'gridcell',
      { name: 'Grinning face' },
      { timeout: 5000 },
    ),
  )

  expect(onSelect).toHaveBeenCalledWith('😀')
  const urls = fetched.mock.calls.map(([input]) => String(input))
  expect(urls).toContain('/emojibase/en/data.json')
  for (const url of urls) expect(url).toMatch(/^\/emojibase\//)
})
