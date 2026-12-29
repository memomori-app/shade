import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { EditorPreferencesPanel } from '@memomori-app/shade/markdown/components/organisms/editor-preferences-panel'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'

const meta = {
  title: 'Organisms/EditorPreferencesPanel',
  component: EditorPreferencesPanel,
  args: {
    preferences: defaultEditorPreferences,
    togglePreference: fn(),
    onSidePanelsChange: fn(),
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
    const { preferences } = args
    return (
      <EditorPreferencesPanel
        {...args}
        togglePreference={(key) => {
          args.togglePreference(key)
          updateArgs({
            preferences: { ...preferences, [key]: !preferences[key] },
          })
        }}
        onSidePanelsChange={(sidePanels) => {
          args.onSidePanelsChange(sidePanels)
          updateArgs({ preferences: { ...preferences, sidePanels } })
        }}
      />
    )
  },
} satisfies Meta<typeof EditorPreferencesPanel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const VimEnabled: Story = {
  args: { preferences: { ...defaultEditorPreferences, vimMode: true } },
}

export const NestedTogglesDisabled: Story = {
  args: {
    preferences: {
      ...defaultEditorPreferences,
      lineNumber: false,
    },
  },
}

export const SidePanelsAll: Story = {
  play: ({ canvas }) => canvas.getAllByRole('switch').at(-1)?.scrollIntoView(),
  args: {
    preferences: {
      ...defaultEditorPreferences,
      sidePanels: {
        outline: true,
        siblings: true,
        metadata: true,
        links: true,
        externalLinks: true,
        backlinks: true,
      },
    },
  },
}
