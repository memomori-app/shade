import { useEffect } from 'react'
import type { Preview } from '@storybook/react-vite'
import { RowSheetProvider } from '@memomori-app/shade/file/components/organisms/row-sheet-provider'
import { ToastProvider } from '@memomori-app/shade/core/state/contexts/toast-context'
import {
  createThemes,
  darkTheme,
  lightTheme,
} from '@memomori-app/shade/core/lib/theme'
import './styles.css'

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
            <Story />
          </RowSheetProvider>
        </ToastProvider>
      )
    },
  ],
}

export default preview
