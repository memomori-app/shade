import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ExternalLinksSection } from '@memomori-app/shade/markdown/components/molecules/external-links-section'

const meta = {
  title: 'Molecules/ExternalLinksSection',
  component: ExternalLinksSection,
  args: {
    title: 'External links',
    links: [
      { href: 'https://example.com/ferns', label: 'Ferns' },
      {
        href: 'https://example.com/soil',
        label: 'A long page title about mixing soil for pots kept in the shade',
      },
    ],
  },
} satisfies Meta<typeof ExternalLinksSection>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const HandledByTheApp: Story = { args: { onNavigate: fn() } }
