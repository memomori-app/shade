import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Slideshow } from '@memomori-app/shade/core/components/organisms/slideshow'

const slides = [
  <h2 className="text-3xl font-semibold">Watering plan</h2>,
  <p>Water the fern every other day.</p>,
  <p>Water the basil when its leaves droop.</p>,
]

export default function WateringPlan() {
  const [index, setIndex] = useState<number | null>(null)

  return (
    <>
      <Button variant="outline" onClick={() => setIndex(0)}>
        Present
      </Button>
      {index !== null && (
        <Slideshow
          label="Watering plan"
          slides={slides}
          index={index}
          onIndexChange={setIndex}
          onClose={() => setIndex(null)}
        />
      )}
    </>
  )
}
