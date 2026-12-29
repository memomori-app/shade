import type { Meta, StoryObj } from '@storybook/react-vite'
import { UploadToolbar } from '@memomori-app/shade/file/components/organisms/upload-toolbar'

const meta = {
  title: 'Organisms/UploadToolbar',
  component: UploadToolbar,
  args: {
    onUploadFile: () => {},
    onUploadDirectory: () => {},
    onNewDirectory: () => {},
  },
} satisfies Meta<typeof UploadToolbar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
