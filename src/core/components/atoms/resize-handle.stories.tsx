import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ResizeHandle } from '@memomori-app/shade/core/components/atoms/resize-handle'

const DEFAULT_WIDTH = 240

const meta = {
  title: 'Atoms/ResizeHandle',
  component: ResizeHandle,
  args: {
    label: 'Resize the column',
    min: 160,
    max: 480,
    onResize: fn(),
  },
  render: function Render(args) {
    const [width, setWidth] = useState(DEFAULT_WIDTH)
    return (
      <div
        className="relative h-64 border border-line p-4 text-sm text-muted"
        style={{ width }}
      >
        <p className="text-foreground tabular-nums">{width}px</p>
        <p className="mt-2">
          Drag the right edge, or focus it and press the arrow keys.
          Double-click to reset.
        </p>
        <ResizeHandle
          {...args}
          onResize={(next) => {
            args.onResize(next)
            setWidth(next ?? DEFAULT_WIDTH)
          }}
        />
      </div>
    )
  },
} satisfies Meta<typeof ResizeHandle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
