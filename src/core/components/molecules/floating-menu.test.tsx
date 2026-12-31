import { fireEvent, render, screen } from '@testing-library/react'
import { Plus } from 'lucide-react'
import { expect, test, vi } from 'vitest'
import { FloatingMenu } from '@memomori-app/shade/core/components/molecules/floating-menu'

test('an action closes the dial before it runs', () => {
  const calls: string[] = []
  render(
    <FloatingMenu
      label="Create"
      icon={<Plus />}
      actions={[
        { label: 'Write', icon: Plus, onClick: () => calls.push('write') },
      ]}
      open
      onOpenChange={(open) => calls.push(open ? 'open' : 'close')}
    />,
  )

  fireEvent.click(screen.getByRole('button', { name: 'Write' }))

  expect(calls).toEqual(['close', 'write'])
})

test('a closed dial shows only its button, which opens it', () => {
  const onOpenChange = vi.fn()
  render(
    <FloatingMenu
      label="Create"
      icon={<Plus />}
      actions={[{ label: 'Write', icon: Plus, onClick: () => {} }]}
      open={false}
      onOpenChange={onOpenChange}
    />,
  )

  expect(screen.queryByRole('button', { name: 'Write' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Create' }))
  expect(onOpenChange).toHaveBeenCalledWith(true)
})
