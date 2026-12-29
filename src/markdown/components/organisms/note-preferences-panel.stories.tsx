import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { NotePreferencesPanel } from '@memomori-app/shade/markdown/components/organisms/note-preferences-panel'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'

const meta = {
  title: 'Organisms/NotePreferencesPanel',
  component: NotePreferencesPanel,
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
      <NotePreferencesPanel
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
} satisfies Meta<typeof NotePreferencesPanel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SidePanelsAll: Story = {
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
