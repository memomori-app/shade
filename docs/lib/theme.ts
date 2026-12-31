import {
  createThemes,
  darkTheme,
  lightTheme,
} from '@memomori-app/shade/core/lib/theme'

export const { startTheme, setThemePreference, getTheme } = createThemes({
  themes: [lightTheme, darkTheme],
  storageKey: 'shade-docs-theme',
})
