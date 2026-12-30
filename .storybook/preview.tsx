import { useEffect } from 'react'
import type { Preview } from '@storybook/react-vite'
import { MINIMAL_VIEWPORTS } from 'storybook/viewport'
import { RowSheetProvider } from '@memomori-app/shade/file/components/organisms/row-sheet-provider'
import { ToastProvider } from '@memomori-app/shade/core/state/contexts/toast-context'
import {
  createThemes,
  darkTheme,
  lightTheme,
} from '@memomori-app/shade/core/lib/theme'
import { ThemeProvider } from '@memomori-app/shade/native/state/contexts/theme-context'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import './styles.css'

const NO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 }

const themes = [lightTheme, darkTheme]
const { isThemePreference, setThemePreference } = createThemes({
  themes,
  storageKey: 'shade-storybook-theme',
})

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Theme',
      toolbar: {
        icon: 'mirror',
        dynamicTitle: true,
        items: [
          { value: 'system', title: 'System' },
          ...themes.map(({ id, label }) => ({ value: id, title: label })),
        ],
      },
    },
  },
  initialGlobals: { theme: 'system' },
  parameters: {
    layout: 'padded',
    viewport: {
      options: {
        ...MINIMAL_VIEWPORTS,
        laptop: {
          name: 'Laptop',
          styles: { width: '1024px', height: '720px' },
          type: 'desktop',
        },
      },
    },
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/ } },
  },
  decorators: [
    (Story, { globals: { theme } }) => {
      useEffect(() => {
        if (isThemePreference(theme)) setThemePreference(theme)
      }, [theme])
      return (
        <ToastProvider>
          <RowSheetProvider scope="story">
            <ThemeProvider colorScheme={theme}>
              <SafeAreaInsetsContext.Provider value={NO_INSETS}>
                <Story />
              </SafeAreaInsetsContext.Provider>
            </ThemeProvider>
          </RowSheetProvider>
        </ToastProvider>
      )
    },
  ],
}

export default preview
