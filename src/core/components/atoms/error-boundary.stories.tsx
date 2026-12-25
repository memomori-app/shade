import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ErrorBoundary } from '@memomori-app/shade/core/components/atoms/error-boundary'
import { Message } from '@memomori-app/shade/core/components/atoms/message'

function Fragile() {
  const [broken, setBroken] = useState(false)
  if (broken) throw new Error('The preview broke')
  return (
    <Button variant="outline" onClick={() => setBroken(true)}>
      Break the preview
    </Button>
  )
}

const meta = {
  title: 'Atoms/ErrorBoundary',
  component: ErrorBoundary,
  args: {
    children: <Fragile />,
    fallback: (retry) => (
      <Message title="Couldn’t show the preview." onRetry={retry} />
    ),
  },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof ErrorBoundary>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
