import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Kbd } from '@memomori-app/shade/core/components/atoms/kbd'
import { ShortcutKeys } from '@memomori-app/shade/core/components/molecules/shortcut-keys'

export default function Keys() {
  return (
    <Flex align="center" gap={6} wrap>
      <Kbd>Esc</Kbd>
      <ShortcutKeys keys={['Mod-Shift-p']} />
    </Flex>
  )
}
