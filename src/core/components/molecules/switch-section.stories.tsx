import type { Meta, StoryObj } from '@storybook/react-vite'
import { SwitchSection } from '@memomori-app/shade/core/components/molecules/switch-section'

const meta = {
  title: 'Molecules/SwitchSection',
  component: SwitchSection,
  args: {
    title: 'Anyone with the link',
    checked: false,
    onCheckedChange: () => {},
  },
  decorators: [
    (Story) => (
      <div className="max-w-md px-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SwitchSection>

export default meta
type Story = StoryObj<typeof meta>

export const Off: Story = {}

export const On: Story = { args: { checked: true } }

export const Pending: Story = { args: { pending: true } }
