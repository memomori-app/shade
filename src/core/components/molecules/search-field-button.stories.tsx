import type { Meta, StoryObj } from '@storybook/react-vite'
import { SearchFieldButton } from '@memomori-app/shade/core/components/molecules/search-field-button'

const meta = {
  title: 'Molecules/SearchFieldButton',
  component: SearchFieldButton,
  args: { label: 'Search all files', onClick: () => {} },
} satisfies Meta<typeof SearchFieldButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
