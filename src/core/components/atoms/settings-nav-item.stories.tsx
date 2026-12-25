import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Keyboard, Palette, SquarePen } from 'lucide-react'
import { SettingsNavItem } from '@memomori-app/shade/core/components/atoms/settings-nav-item'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

const meta = {
  title: 'Atoms/SettingsNavItem',
  component: SettingsNavItem,
  args: {
    active: false,
    children: (
      <>
        <Palette aria-hidden />
        <span className="truncate">Appearance</span>
      </>
    ),
  },
  argTypes: { children: { control: false }, render: { control: false } },
  decorators: [
    (Story) => (
      <div className="w-56">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SettingsNavItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Active: Story = { args: { active: true } }
export const AsLink: Story = { args: { render: <a href="#appearance" /> } }

const sections = [
  { label: 'Appearance', Icon: Palette },
  { label: 'Editor', Icon: SquarePen },
  { label: 'Shortcuts', Icon: Keyboard },
]

export const Navigation: Story = {
  render: function Render() {
    const [active, setActive] = useState('Editor')
    return (
      <Stack aria-label="Settings" as="nav" gap={1}>
        {sections.map(({ label, Icon }) => (
          <SettingsNavItem
            key={label}
            active={label === active}
            onClick={() => setActive(label)}
          >
            <Icon aria-hidden />
            <span className="truncate">{label}</span>
          </SettingsNavItem>
        ))}
      </Stack>
    )
  },
}
