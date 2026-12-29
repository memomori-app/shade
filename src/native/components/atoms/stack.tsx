import {
  Flex,
  type FlexProps,
} from '@memomori-app/shade/native/components/atoms/flex'

export function Stack(props: Omit<FlexProps, 'direction' | 'wrap'>) {
  return <Flex {...props} direction="column" />
}
