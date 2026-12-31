import type { Meta, StoryObj } from '@storybook/react-vite'
import { PathBarTitle } from '@memomori-app/shade/file/components/molecules/path-bar-title'

const meta = {
  title: 'Molecules/PathBarTitle',
  component: PathBarTitle,
  args: { fileName: 'release-notes.md' },
} satisfies Meta<typeof PathBarTitle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Renaming: Story = {
  args: { editing: true, onSubmitRename: () => {}, onCancelRename: () => {} },
}

export const WithMenu: Story = {
  args: {
    menu: [{ key: 'share', label: 'Share', icon: null, onClick: () => {} }],
  },
}

export const Untitled: Story = { args: { fileName: '' } }

const LONG_FILE_NAME =
  'quarterly-planning-notes-and-retrospective-follow-up-items-2026.md'

export const LongName: Story = { args: { fileName: LONG_FILE_NAME } }

export const RenamingLongName: Story = {
  args: {
    fileName: LONG_FILE_NAME,
    editing: true,
    onSubmitRename: () => {},
    onCancelRename: () => {},
  },
}
