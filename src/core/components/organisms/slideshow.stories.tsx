import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Slideshow } from '@memomori-app/shade/core/components/organisms/slideshow'

const slides = [
  <h2 key="title" className="text-3xl font-semibold">
    Watering plan
  </h2>,
  <Stack key="fern" gap={2}>
    <h2 className="text-xl font-semibold">The fern</h2>
    <p>Water it every other day.</p>
  </Stack>,
  <Stack key="basil" gap={2}>
    <h2 className="text-xl font-semibold">The basil</h2>
    <p>Water it when its leaves droop.</p>
  </Stack>,
]

const meta = {
  title: 'Organisms/Slideshow',
  component: Slideshow,
  args: {
    label: 'Watering plan',
    slides,
    index: 0,
    onIndexChange: fn(),
    onClose: fn(),
  },
} satisfies Meta<typeof Slideshow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: function Render(args) {
    const [index, setIndex] = useState<number | null>(null)
    return (
      <>
        <Button variant="outline" onClick={() => setIndex(0)}>
          Present
        </Button>
        {index !== null && (
          <Slideshow
            {...args}
            index={index}
            onIndexChange={setIndex}
            onClose={() => setIndex(null)}
          />
        )}
      </>
    )
  },
}

export const Open: Story = {}

export const LongSlide: Story = {
  args: {
    slides: [
      <Stack key="long" gap={2}>
        {Array.from({ length: 60 }, (_, i) => (
          <p key={i}>Water plant {i + 1}.</p>
        ))}
      </Stack>,
    ],
  },
}
