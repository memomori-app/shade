import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import {
  DirectoryTree,
  type UseDirectories,
} from '@memomori-app/shade/file/components/organisms/directory-tree'
import { createTreeStore } from '@memomori-app/shade/file/state/contexts/tree-store'
import { useDirectories } from '@memomori-app/shade/file/test-fixtures/directories'

test('picking a directory selects it and shows what is inside', () => {
  const store = createTreeStore(null)
  render(<DirectoryTree tree={{ store }} useDirectories={useDirectories} />)
  expect(screen.queryByText('Beds')).toBeNull()

  fireEvent.click(screen.getByText('Garden'))

  expect(store.state.selected?.path).toBe('Garden')
  expect(screen.getByText('Beds')).toBeTruthy()
})

test('a directory that cannot load says so instead of looking empty', () => {
  const failsInside: UseDirectories = (parent, enabled) =>
    parent
      ? { isLoading: false, isError: enabled, refetch: () => {} }
      : useDirectories(parent, enabled)
  render(
    <DirectoryTree
      tree={{ store: createTreeStore(null) }}
      useDirectories={failsInside}
    />,
  )

  fireEvent.click(screen.getByText('Garden'))

  expect(screen.getByText("Couldn't load directories.")).toBeTruthy()
  expect(screen.queryByText('empty')).toBeNull()
})
