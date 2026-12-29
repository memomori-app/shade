import { act, fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import {
  DirectoryTree,
  type TreeDirectory,
} from '@memomori-app/shade/file/components/organisms/directory-tree'
import { MoveDialog } from '@memomori-app/shade/file/components/organisms/move-dialog'
import { useDirectories } from '@memomori-app/shade/file/test-fixtures/directories'

function openDialog(props: { hideRoot?: boolean } = {}) {
  const onSubmit = vi.fn()
  const onCreate =
    vi.fn<
      (
        directory: { name: string; parentPath: string | null },
        onCreated: (created: TreeDirectory) => void,
      ) => void
    >()
  render(
    <MoveDialog
      open
      pending={false}
      creating={false}
      onClose={() => {}}
      onSubmit={onSubmit}
      onCreate={onCreate}
      renderTree={(tree) => (
        <DirectoryTree tree={tree} useDirectories={useDirectories} />
      )}
      {...props}
    />,
  )
  return { onSubmit, onCreate }
}

const button = (name: string) =>
  screen.getByRole<HTMLButtonElement>('button', { name })

function createHerbsInGarden() {
  fireEvent.click(screen.getByText('Garden'))
  fireEvent.click(button('New directory'))
  const input = screen.getByRole('textbox')
  fireEvent.change(input, { target: { value: 'Herbs' } })
  fireEvent.keyDown(input, { key: 'Enter' })
}

const herbs = { id: 'herbs', name: 'Herbs', path: 'Garden/Herbs' }

test('a new directory is created in the picked one and becomes the target', () => {
  const { onCreate, onSubmit } = openDialog()
  createHerbsInGarden()
  expect(onCreate.mock.lastCall![0]).toEqual({
    name: 'Herbs',
    parentPath: 'Garden',
  })

  act(() => onCreate.mock.lastCall![1](herbs))
  fireEvent.click(button('Move'))

  expect(onSubmit).toHaveBeenCalledWith('Garden/Herbs')
})

test('a target picked while the directory is being created stays picked', () => {
  const { onCreate, onSubmit } = openDialog()
  createHerbsInGarden()
  fireEvent.click(screen.getByText('Kitchen'))

  act(() => onCreate.mock.lastCall![1](herbs))
  fireEvent.click(button('Move'))

  expect(onSubmit).toHaveBeenCalledWith('Kitchen')
})

test('without a root row a new directory needs a picked parent', () => {
  openDialog({ hideRoot: true })
  expect(button('New directory').disabled).toBe(true)

  fireEvent.click(screen.getByText('Garden'))

  expect(button('New directory').disabled).toBe(false)
})
