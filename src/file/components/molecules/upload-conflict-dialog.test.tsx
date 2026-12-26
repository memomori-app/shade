import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { UploadConflictDialog } from '@memomori-app/shade/file/components/molecules/upload-conflict-dialog'

test.each([
  ['Keep both', 'rename'],
  ['Replace', 'replace'],
  ['Skip these files', null],
] as const)('%s preserves the upload choice', (label, choice) => {
  const onChoose = vi.fn()
  render(
    <UploadConflictDialog
      names={['notes.md', 'notes.md']}
      onChoose={onChoose}
    />,
  )

  expect(screen.getAllByText('notes.md')).toHaveLength(2)
  fireEvent.click(screen.getByRole('button', { name: label }))

  expect(onChoose).toHaveBeenCalledWith(choice)
})
