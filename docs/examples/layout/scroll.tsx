import { ScrollRegion } from '@memomori-app/shade/core/components/atoms/scroll-region'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

const weeks = Array.from({ length: 20 }, (_, index) => index + 1)

export default function Weeks() {
  return (
    <div className="flex h-full flex-col p-4">
      <Text variant="heading">Watering plan</Text>
      <ScrollRegion>
        {weeks.map((week) => (
          <Text key={week}>Week {week}</Text>
        ))}
      </ScrollRegion>
    </div>
  )
}
