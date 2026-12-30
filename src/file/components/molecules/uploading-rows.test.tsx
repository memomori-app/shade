import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { UploadingRows } from '@memomori-app/shade/file/components/molecules/uploading-rows'

test('a large upload shows its first files and leaves the rest to the panel', () => {
  const uploads = Array.from(
    { length: 500 },
    (_, index) => [`photos/${index}.jpg`, { percent: 0 }] as const,
  )
  render(<UploadingRows uploads={uploads} layout="wide" />)

  expect(screen.getAllByText(/\.jpg$/)).toHaveLength(20)
  expect(screen.getByText('0.jpg')).toBeTruthy()
})
