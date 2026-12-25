import type { ComponentType } from 'react'
import { describe, expect, test } from 'vitest'
import { act, render } from '@testing-library/react'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import previewAnnotations from '../.storybook/preview'

// Every story is rendered once, so a story with a stale prop or a missing provider fails here.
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
  // composeStories over an untyped module record types the stories as `never`; they render fine.
  const stories = Object.entries(composeStories(module as never)) as [
    string,
    ComponentType,
  ][]

  describe(path.replace('./', ''), () => {
    for (const [name, Story] of stories) {
      test(name, async () => {
        const { container } = render(<Story />)
        // A story behind a lazy() chunk commits nothing until its import settles.
        await act(async () => {})
        expect(container.firstElementChild).not.toBeNull()
      })
    }
  })
}
