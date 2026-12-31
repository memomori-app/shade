import { useState } from 'react'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Switch } from '@memomori-app/shade/core/components/atoms/switch'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

export default function LineNumbers() {
  const [on, setOn] = useState(true)

  return (
    <Flex align="center" gap={3}>
      <Text>Line numbers</Text>
      <Switch aria-label="Line numbers" checked={on} onCheckedChange={setOn} />
    </Flex>
  )
}
