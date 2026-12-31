import { useState } from 'react'
import { Keyboard, Palette, SquarePen } from 'lucide-react'
import { SettingsNavItem } from '@memomori-app/shade/core/components/atoms/settings-nav-item'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

const pages = [
  { label: 'Appearance', Icon: Palette },
  { label: 'Editor', Icon: SquarePen },
  { label: 'Shortcuts', Icon: Keyboard },
]

export default function SettingsMenu() {
  const [current, setCurrent] = useState('Appearance')

  return (
    <div className="w-56">
      <Stack as="nav" aria-label="Settings" gap={1}>
        {pages.map(({ label, Icon }) => (
          <SettingsNavItem
            key={label}
            active={label === current}
            onClick={() => setCurrent(label)}
          >
            <Icon aria-hidden />
            {label}
          </SettingsNavItem>
        ))}
      </Stack>
    </div>
  )
}
