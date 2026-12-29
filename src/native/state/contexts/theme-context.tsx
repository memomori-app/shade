import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useColorScheme } from 'react-native'
import {
  themeColors,
  type Colors,
  type ColorScheme,
} from '@memomori-app/shade/native/lib/colors'
import { systemFonts, type Fonts } from '@memomori-app/shade/native/lib/fonts'

type ThemeContextValue = {
  colorScheme: ColorScheme
  colors: Colors
  fonts: Fonts
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useTheme(): ThemeContextValue {
  const theme = useContext(ThemeContext)
  if (!theme) throw new Error('Missing ThemeProvider')
  return theme
}

export function ThemeProvider({
  colorScheme: chosen = 'system',
  colors,
  fonts = systemFonts,
  children,
}: {
  colorScheme?: ColorScheme | 'system'
  colors?: Partial<Colors>
  fonts?: Fonts
  children: ReactNode
}) {
  const system = useColorScheme() === 'dark' ? 'dark' : 'light'
  const colorScheme = chosen === 'system' ? system : chosen
  const theme = useMemo(
    () => ({
      colorScheme,
      colors: { ...themeColors[colorScheme], ...colors },
      fonts,
    }),
    [colorScheme, colors, fonts],
  )
  return <ThemeContext value={theme}>{children}</ThemeContext>
}
