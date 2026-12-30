import type { Meta, StoryObj } from '@storybook/react-vite'
import { PageSection } from '@memomori-app/shade/core/components/atoms/page-section'

const meta = {
  title: 'Atoms/PageSection',
  component: PageSection,
  args: {
    title: 'Address',
    children: <p>Where the page lives.</p>,
  },
} satisfies Meta<typeof PageSection>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
