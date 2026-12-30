import type { Meta, StoryObj } from '@storybook/react-vite'
import { FileIcon } from '@memomori-app/shade/native/components/atoms/file-icon'

const meta = {
  title: 'Atoms/FileIcon',
  component: FileIcon,
  args: { extension: '.md', size: 32 },
} satisfies Meta<typeof FileIcon>

export default meta
type Story = StoryObj<typeof meta>

export const Note: Story = {}
export const Image: Story = { args: { extension: '.png' } }
export const Unknown: Story = { args: { extension: '' } }
