import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ToastList } from '@memomori-app/shade/core/components/molecules/toast-list'
import { useToast } from '@memomori-app/shade/core/state/contexts/toast-context'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

const meta = {
  title: 'Molecules/ToastList',
  component: ToastList,
  args: { toasts: [{ id: 1, message: 'Link copied' }], onDismiss: fn() },
  argTypes: { toasts: { control: false } },
  render: function Render(args) {
    const [toasts, setToasts] = useState(args.toasts)
    return (
      <>
        <Button variant="outline" onClick={() => setToasts(args.toasts)}>
          Show again
        </Button>
        <ToastList
          {...args}
          toasts={toasts}
          onDismiss={(id) => {
            args.onDismiss(id)
            setToasts(toasts.filter((toast) => toast.id !== id))
          }}
        />
      </>
    )
  },
} satisfies Meta<typeof ToastList>

export default meta
type Story = StoryObj<typeof meta>

export const FromUseToast: Story = {
  render: function Render() {
    const { toast } = useToast()
    const [moved, setMoved] = useState(false)
    return (
      <Flex align="center" gap={3} wrap>
        <Button variant="outline" onClick={() => toast('Link copied')}>
          Copy link
        </Button>
        <Button
          variant="outline"
          disabled={moved}
          onClick={() => {
            setMoved(true)
            toast('Moved watering.md to garden', 8000, {
              label: 'Undo',
              onClick: () => setMoved(false),
            })
          }}
        >
          Move note
        </Button>
        <Text as="span" variant="description">
          watering.md is in {moved ? 'garden' : 'journal'}
        </Text>
      </Flex>
    )
  },
}

export const Default: Story = {}

export const Stacked: Story = {
  args: {
    toasts: [
      { id: 1, message: 'Link copied' },
      { id: 2, message: '3 files moved' },
      {
        id: 3,
        message: 'Could not upload notes.md. The file is larger than 25 MB.',
      },
    ],
  },
}

export const WithDescription: Story = {
  args: {
    toasts: [
      {
        id: 1,
        message: 'Failed to update star',
        description:
          'Can’t reach the server. Check your connection and try again.',
      },
      {
        id: 2,
        message: 'Couldn’t save trip.md',
        description:
          'The problem is on our side. Keep this page open and retry in a minute.',
        action: { label: 'Retry', onClick: fn() },
      },
    ],
  },
}

export const LongMessage: Story = {
  args: {
    toasts: [
      {
        id: 1,
        message:
          'Failed to update star. Can’t reach the server. Check your connection and try again.',
      },
      {
        id: 2,
        message:
          'Couldn’t save trip.md. The problem is on our side. Keep this page open and retry in a minute.',
        action: { label: 'Retry', onClick: fn() },
      },
      {
        id: 3,
        message:
          'Could not upload quarterly_report_with_a_name_that_never_breaks_anywhere_final_v2.pdf',
      },
    ],
  },
}

export const WithAction: Story = {
  args: {
    toasts: [
      {
        id: 1,
        message: 'Couldn’t save notes.md',
        action: { label: 'Retry', onClick: fn() },
      },
    ],
  },
}

export const Bottom: Story = {
  args: {
    position: 'bottom',
    toasts: [
      {
        id: 1,
        message: 'meeting-notes-2026-07-25-final-revision.md moved to Projects',
        action: { label: 'Undo', onClick: fn() },
      },
    ],
  },
}

export const ActionPending: Story = {
  args: {
    position: 'bottom',
    toasts: [
      {
        id: 1,
        message: 'Moved 3 items',
        action: { label: 'Undo', onClick: fn(), pending: true },
      },
    ],
  },
}
