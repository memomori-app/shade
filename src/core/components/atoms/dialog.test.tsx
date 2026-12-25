import { expect, test } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@memomori-app/shade/core/components/atoms/dialog'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@memomori-app/shade/core/components/atoms/tooltip'
import { ActionMenu } from '@memomori-app/shade/core/components/molecules/action-menu'
import {
  controlAnimations,
  finishAnimations,
} from '@memomori-app/shade/core/test-fixtures/animations'
import '../../../../.storybook/styles.css'

function topmostAt(element: Element) {
  const box = element.getBoundingClientRect()
  return document.elementFromPoint(
    box.left + box.width / 2,
    box.top + box.height / 2,
  )
}

test.each(['sm', 'md', 'default', 'wide', 'full'] as const)(
  'the close button of a %s dialog sits inside the dialog',
  async (size) => {
    controlAnimations()
    render(
      <Dialog open>
        <DialogContent size={size}>
          <DialogTitle>Notes</DialogTitle>
        </DialogContent>
      </Dialog>,
    )
    await finishAnimations()
    const dialog = screen.getByRole('dialog').getBoundingClientRect()
    const close = screen
      .getByRole('button', { name: 'Close' })
      .getBoundingClientRect()

    expect(close.right).toBeLessThanOrEqual(dialog.right)
    expect(close.right).toBeGreaterThan(dialog.right - 16)
    expect(close.top).toBeGreaterThanOrEqual(dialog.top)
    expect(close.top).toBeLessThan(dialog.top + 16)
  },
)

test.each([
  ['sm', 384],
  ['md', 448],
  ['default', 512],
] as const)('a %s dialog is %i pixels wide', async (size, width) => {
  controlAnimations()
  render(
    <Dialog open>
      <DialogContent size={size}>
        <DialogTitle>Notes</DialogTitle>
      </DialogContent>
    </Dialog>,
  )
  await finishAnimations()
  expect(screen.getByRole('dialog').getBoundingClientRect().width).toBe(width)
})

test('a long title stays clear of the close button', async () => {
  controlAnimations()
  render(
    <Dialog open>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>{'watering '.repeat(20)}</DialogTitle>
        </DialogHeader>
      </DialogContent>
    </Dialog>,
  )
  await finishAnimations()
  expect(
    screen.getByRole('heading').getBoundingClientRect().right,
  ).toBeLessThanOrEqual(
    screen.getByRole('button', { name: 'Close' }).getBoundingClientRect().left +
      4,
  )
})

test('a tooltip and a menu opened from a dialog paint above it', async () => {
  controlAnimations()
  render(
    <Dialog open>
      <DialogContent>
        <DialogTitle>Notes</DialogTitle>
        <Tooltip open>
          <TooltipTrigger render={<Button />}>Pin</TooltipTrigger>
          <TooltipContent side="right">Keep on top</TooltipContent>
        </Tooltip>
        <ActionMenu
          actions={[
            { key: 'copy', label: 'Copy', icon: null, onClick: () => {} },
          ]}
          trigger={<Button />}
          triggerContent="More"
        />
        <div className="h-40" />
      </DialogContent>
    </Dialog>,
  )
  await finishAnimations()
  const dialog = document.querySelector('[data-slot=dialog-content]')!
  const tip = await screen.findByText('Keep on top')
  tip.style.pointerEvents = 'auto'
  expect(dialog.contains(topmostAt(tip))).toBe(false)

  await act(async () => screen.getByText('More').click())
  const item = await screen.findByRole('menuitem', { name: 'Copy' })
  await finishAnimations()
  expect(topmostAt(item)).toBe(item)
})
