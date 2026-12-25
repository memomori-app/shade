import { Fragment } from 'react'
import { Kbd } from '@memomori-app/shade/core/components/atoms/kbd'
import { shortcutKeys } from '@memomori-app/shade/core/lib/shortcuts'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

function Separator({ children }: { children: string }) {
  return (
    <Text as="span" variant="caption">
      {children}
    </Text>
  )
}

export function ShortcutKeys({ keys }: { keys: readonly string[] }) {
  return (
    <Flex as="span" align="center" gap={1}>
      {keys.map((combo, index) => (
        <Fragment key={combo}>
          {index > 0 && <Separator>or</Separator>}
          {shortcutKeys(combo).map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </Fragment>
      ))}
    </Flex>
  )
}
