import { render, screen } from '@testing-library/react'
import { beforeAll, expect, test } from 'vitest'
import {
  loadSheet,
  Sheet,
} from '@memomori-app/shade/core/components/atoms/sheet'

beforeAll(async () => {
  await loadSheet()
})

test.each(['bottom', 'left', 'right'] as const)(
  'a %s sheet slides in from that edge',
  (side) => {
    render(
      <Sheet side={side} open onOpenChange={() => {}} title="Menu">
        Rows
      </Sheet>,
    )
    expect(
      screen
        .getByRole('dialog', { name: 'Menu' })
        .getAttribute('data-vaul-drawer-direction'),
    ).toBe(side)
  },
)
