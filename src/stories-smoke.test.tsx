import type { ComponentType } from 'react'
import { describe, expect, test } from 'vitest'
import { act, render } from '@testing-library/react'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import previewAnnotations from '../.storybook/preview'

setProjectAnnotations(previewAnnotations)

const storyModules = import.meta.glob<Record<string, unknown>>(
  './*/components/**/*.stories.tsx',
  { eager: true },
)

const entries = Object.entries(storyModules).sort(([a], [b]) =>
  a.localeCompare(b),
)

test('there are stories to smoke test', () => {
  expect(entries.length).toBeGreaterThan(0)
})

for (const [path, module] of entries) {
  // composeStories types the stories of an untyped module as `never`.
  const stories = Object.entries(composeStories(module as never)) as [
    string,
    ComponentType,
  ][]

  describe(path.replace('./', ''), () => {
    for (const [name, Story] of stories) {
      test(name, async () => {
        const { container } = render(<Story />)
        await act(async () => {})
        expect(container.firstElementChild).not.toBeNull()
      })
    }
  })
}
