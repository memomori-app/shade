import type { Meta, StoryObj } from '@storybook/react-vite'
import { Folder } from 'lucide-react'
import { FileName } from '@memomori-app/shade/file/components/atoms/file-name'

const meta = {
  title: 'Atoms/FileName',
  component: FileName,
  args: { fileName: 'roadmap.md' },
} satisfies Meta<typeof FileName>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const NestedPath: Story = { args: { fileName: 'notes/2026/roadmap.md' } }
export const Drawing: Story = {
  args: { fileName: 'architecture.excalidraw' },
}
export const CustomIcon: Story = {
  args: {
    fileName: 'Design',
    icon: <Folder size={16} />,
    iconClassName: 'text-faint',
  },
}
export const Truncated: Story = {
  args: { fileName: 'a-very-long-file-name-that-does-not-fit-in-the-row.md' },
  decorators: [
    (Story) => (
      <div className="flex w-40">
        <Story />
      </div>
    ),
  ],
}
