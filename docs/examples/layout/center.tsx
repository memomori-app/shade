import { Center } from '@memomori-app/shade/core/components/atoms/center'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

export default function Empty() {
  return (
    <div className="flex h-full">
      <Center fill>
        <Text variant="description">Nothing here yet.</Text>
      </Center>
    </div>
  )
}
