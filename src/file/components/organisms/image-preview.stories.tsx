import type { Meta, StoryObj } from '@storybook/react-vite'
import { ImagePreview } from '@memomori-app/shade/file/components/organisms/image-preview'
import { imageOf } from '@memomori-app/shade/file/test-fixtures/image'

const meta = {
  title: 'Organisms/ImagePreview',
  component: ImagePreview,
  args: { url: imageOf(640, 400), fileName: 'photo.png' },
  decorators: [
    (Story) => (
      <div className="flex h-64 flex-col">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ImagePreview>

export default meta
type Story = StoryObj<typeof meta>

export const LargerThanThePane: Story = {}
export const Small: Story = { args: { url: imageOf(64, 40) } }
