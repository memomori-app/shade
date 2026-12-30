import { Linking } from 'react-native'
import {
  Text,
  type TextProps,
} from '@memomori-app/shade/native/components/atoms/text'

export function TextLink({
  href,
  onPress = href === undefined ? undefined : () => void Linking.openURL(href),
  ...props
}: Omit<TextProps, 'variant' | 'underline' | 'role'> & { href?: string }) {
  return (
    <Text
      variant="description"
      {...props}
      role={href === undefined ? 'button' : 'link'}
      onPress={onPress}
      underline
    />
  )
}
