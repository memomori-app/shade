import { useState } from 'react'
import { Bold, Italic, Strikethrough } from 'lucide-react'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'

export default function Formatting() {
  const [bold, setBold] = useState(true)

  return (
    <Flex gap={1}>
      <IconButton label="Bold" active={bold} onClick={() => setBold(!bold)}>
        <Bold />
      </IconButton>
      <IconButton label="Italic">
        <Italic />
      </IconButton>
      <IconButton label="Strikethrough" disabled>
        <Strikethrough />
      </IconButton>
    </Flex>
  )
}
