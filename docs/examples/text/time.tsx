import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { Timestamp } from '@memomori-app/shade/core/components/atoms/timestamp'

const changed = Date.now() - 5 * 60_000

export default function Changed() {
  return (
    <Text variant="description">
      Changed <Timestamp at={changed} />
    </Text>
  )
}
