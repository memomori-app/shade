import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { AppearancePanel } from '@memomori-app/shade/core/components/organisms/appearance-panel'
import { darkTheme, lightTheme } from '@memomori-app/shade/core/lib/theme'

const meta = {
  title: 'Organisms/AppearancePanel',
  component: AppearancePanel,
  args: {
    themes: [lightTheme, darkTheme],
    theme: 'system',
    onThemeChange: fn(),
    font: 'jetbrains-mono',
    onFontChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>()
    return (
      <AppearancePanel
        {...args}
        onThemeChange={(theme) => {
          args.onThemeChange(theme)
          updateArgs({ theme })
        }}
        onFontChange={(font) => {
          args.onFontChange(font)
          updateArgs({ font })
        }}
      />
    )
  },
} satisfies Meta<typeof AppearancePanel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const LongFontName: Story = {
  args: { theme: 'dark', font: 'atkinson-hyperlegible-mono' },
}
