import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { TextLink } from '@memomori-app/shade/core/components/atoms/text-link'

export default function Sentence() {
  return (
    <Text>
      Read{' '}
      <TextLink inline newTab href="https://github.com/memomori-app/shade">
        the code
      </TextLink>{' '}
      on GitHub.
    </Text>
  )
}
