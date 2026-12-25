import { afterEach, expect, test, vi } from 'vitest'
import {
  createThemes,
  darkTheme,
  getColorScheme,
  lightTheme,
  subscribeTheme,
} from '@memomori-app/shade/core/lib/theme'

const storageKey = 'sample-theme'
const { getThemePreference, setThemePreference, startTheme } = createThemes({
  themes: [lightTheme, darkTheme],
  storageKey,
})

afterEach(() => {
  localStorage.clear()
  delete document.documentElement.dataset.theme
  delete document.documentElement.dataset.themePreference
  document.documentElement.style.removeProperty('color-scheme')
})

test('a chosen theme sets the color scheme, keeps the choice and tells the components', () => {
  const changed = vi.fn()
  const stop = subscribeTheme(changed)
  setThemePreference('dark')
  stop()

  expect(getColorScheme()).toBe('dark')
  expect(localStorage.getItem(storageKey)).toBe('dark')
  expect(changed).toHaveBeenCalledTimes(1)
})

test('a stored theme that no longer exists falls back to the system', () => {
  localStorage.setItem(storageKey, 'gone')
  startTheme()()
  expect(getThemePreference()).toBe('system')
})
