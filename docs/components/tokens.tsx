import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

export function Tokens({ about }: { about: Record<string, string> }) {
  return (
    <Stack as="dl">
      {Object.entries(about).map(([name, description]) => (
        <div
          key={name}
          className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-4 py-2"
        >
          <dt className="sr-only">{name}</dt>
          <span
            aria-hidden
            className="flex h-10 overflow-hidden rounded border border-line"
          >
            {['light', 'dark'].map((colorScheme) => (
              <span
                key={colorScheme}
                className="flex-1"
                style={{ colorScheme, background: `var(--theme-${name})` }}
              />
            ))}
          </span>
          <dd className="min-w-0">
            <Text as="span" variant="label">
              {name}
            </Text>
            <Text variant="description">{description}</Text>
          </dd>
        </div>
      ))}
    </Stack>
  )
}
