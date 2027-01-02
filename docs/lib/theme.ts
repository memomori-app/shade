import {
  createThemes,
  darkTheme,
  lightTheme,
} from '@memomori-app/shade/core/lib/theme'

export const THEME_KEY = 'shade-docs-theme'

export const { startTheme, setThemePreference, nextThemePreference } =
  createThemes({
    themes: [lightTheme, darkTheme],
    storageKey: THEME_KEY,
  })
