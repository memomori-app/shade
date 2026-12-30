import type { Meta, StoryObj } from '@storybook/react-vite'
import { PageTitle } from '@memomori-app/shade/core/components/atoms/page-title'

const meta = {
  title: 'Atoms/PageTitle',
  component: PageTitle,
  args: { children: 'Appearance' },
  globals: { viewport: { value: 'mobile1' } },
} satisfies Meta<typeof PageTitle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const LongName: Story = {
  args: { children: 'a-very-long-address-nobody-shortened.example.com' },
}
