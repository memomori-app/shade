import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@memomori-app/shade/core/components/atoms/tooltip'

afterEach(cleanup)

test('the pointer passes through a tooltip to the button it covers', () => {
  render(
    <Tooltip defaultOpen>
      <TooltipTrigger>Share</TooltipTrigger>
      <TooltipContent>Share this note</TooltipContent>
    </Tooltip>,
  )
  const popup = screen.getByText('Share this note')
  const { left, top, width, height } = popup.getBoundingClientRect()

  const hit = document.elementFromPoint(left + width / 2, top + height / 2)

  expect(popup.contains(hit)).toBe(false)
})
