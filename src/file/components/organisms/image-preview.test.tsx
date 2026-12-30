import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import '../../../../.storybook/styles.css'
import { ImagePreview } from '@memomori-app/shade/file/components/organisms/image-preview'
import { imageOf } from '@memomori-app/shade/file/test-fixtures/image'

function show(width: number, height: number) {
  render(
    <div style={{ display: 'flex', flexDirection: 'column', height: 256 }}>
      <ImagePreview url={imageOf(width, height)} fileName="photo.png" />
    </div>,
  )
}

test('an image cut to fit opens at its own size, and Enter fits it again', async () => {
  show(4000, 2500)
  const image = await screen.findByRole('button', { name: 'photo.png' })
  expect(image.getAttribute('aria-pressed')).toBe('false')

  fireEvent.click(image)
  expect(image.getAttribute('aria-pressed')).toBe('true')
  expect(image.clientWidth).toBe(4000)

  fireEvent.keyDown(image, { key: 'Enter' })
  expect(image.getAttribute('aria-pressed')).toBe('false')
  expect(image.clientWidth).toBeLessThan(4000)
})

test('an image that already fits is not a button', async () => {
  show(64, 40)
  const image = screen.getByRole<HTMLImageElement>('img', { name: 'photo.png' })
  await image.decode()
  await new Promise(requestAnimationFrame)

  expect(image.tabIndex).toBe(-1)
  expect(screen.queryByRole('button')).toBeNull()
})
