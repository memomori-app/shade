import { Platform, type TextStyle } from 'react-native'

export type FontWeight = 'regular' | 'medium' | 'semibold'

export type Fonts = Record<
  FontWeight,
  Pick<TextStyle, 'fontFamily' | 'fontWeight'>
>

const fontFamily = Platform.select({ ios: 'Menlo', default: 'monospace' })

export const systemFonts: Fonts = {
  regular: { fontFamily, fontWeight: '400' },
  medium: { fontFamily, fontWeight: '500' },
  semibold: { fontFamily, fontWeight: '600' },
}
