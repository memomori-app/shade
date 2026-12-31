import { useState, type CSSProperties } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Checkbox } from '@memomori-app/shade/core/components/atoms/checkbox'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

const sepia = {
  colorScheme: 'light',
  '--theme-surface': '#f6efe0',
  '--theme-surface-raised': '#fcf8ee',
  '--theme-foreground': '#3b2f20',
  '--theme-muted': '#6b5a44',
  '--theme-line': '#e0d3ba',
  '--theme-line-strong': '#cbb995',
  '--theme-primary': '#7a4a1e',
  '--theme-primary-hover': '#653b16',
  '--theme-on-primary': '#ffffff',
  '--theme-selected': '#7a4a1e',
} as CSSProperties

export default function Sepia() {
  const [done, setDone] = useState(true)

  return (
    <div
      style={sepia}
      className="rounded-lg border border-line bg-surface p-6 text-foreground"
    >
      <Stack gap={4}>
        <Text variant="heading">Watering plan</Text>
        <Checkbox
          label="Water the ferns"
          checked={done}
          onCheckedChange={setDone}
        />
        <Flex gap={2}>
          <Button>Save</Button>
          <Button variant="outline">Cancel</Button>
        </Flex>
      </Stack>
    </div>
  )
}
