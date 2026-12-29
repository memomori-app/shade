import {
  Flex,
  type FlexProps,
} from '@memomori-app/shade/native/components/atoms/flex'

export function Center(props: Omit<FlexProps, 'align' | 'justify'>) {
  return <Flex {...props} align="center" justify="center" />
}
