import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { UploadToolbar } from '@memomori-app/shade/file/components/organisms/upload-toolbar'

function setup() {
  const handlers = {
    onUploadFile: vi.fn(),
    onUploadDirectory: vi.fn(),
    onNewDirectory: vi.fn(),
  }

  render(<UploadToolbar {...handlers} />)

  return handlers
}

describe('UploadToolbar create actions', () => {
  test('upload offers a file and a directory', () => {
    const { onUploadFile, onUploadDirectory } = setup()

    fireEvent.click(screen.getByText('Upload'))
    fireEvent.click(screen.getByText('Upload file'))
    expect(onUploadFile).toHaveBeenCalledOnce()

    fireEvent.click(screen.getByText('Upload'))
    fireEvent.click(screen.getByText('Upload directory'))
    expect(onUploadDirectory).toHaveBeenCalledOnce()
  })
})
