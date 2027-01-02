import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, test } from 'vitest'
import '../../../../test-styles.css'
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

test.each([
  { width: 4000, height: 1000 },
  { width: 1000, height: 4000 },
  { width: 64, height: 40 },
])(
  'the skeleton of a $width by $height image takes the room the image takes, so nothing moves when it lands',
  async (size) => {
    const { container, rerender } = render(<div />)
    const frame = (url: string) => (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: 500,
          height: 256,
        }}
      >
        <ImagePreview key={url} url={url} fileName="photo.png" size={size} />
      </div>
    )
    const box = (selector: string) => {
      const { x, y, width, height } = container
        .querySelector(selector)!
        .getBoundingClientRect()
      return [x, y, width, height].map(Math.round)
    }

    rerender(frame('/never-answers.png'))
    const loading = box('.skeleton-bar')

    rerender(frame(imageOf(size.width, size.height)))
    await waitFor(() => expect(screen.queryByRole('status')).toBeNull())
    expect(box('img')).toEqual(loading)
  },
)

test('the next image starts out loading and fitted', async () => {
  const { rerender } = render(
    <ImagePreview url={imageOf(4000, 2500)} fileName="a.png" />,
  )
  fireEvent.click(await screen.findByRole('button', { name: 'a.png' }))

  rerender(<ImagePreview url="/never-answers.png" fileName="b.png" />)

  expect(screen.getByRole('status', { name: 'Loading' })).toBeTruthy()
  expect(screen.queryByRole('button')).toBeNull()
})

test('an image that fails to load ends its skeleton', async () => {
  render(<ImagePreview url="data:image/png,broken" fileName="photo.png" />)

  expect(screen.getByRole('status', { name: 'Loading' })).toBeTruthy()
  await waitFor(() => expect(screen.queryByRole('status')).toBeNull())
})

test('a damaged image says so instead of showing a broken picture', async () => {
  render(<ImagePreview url="data:image/png;base64,AAAA" fileName="photo.png" />)

  expect((await screen.findByRole('alert')).textContent).toContain(
    'This image can’t be shown.',
  )
  expect(screen.queryByRole('img')).toBeNull()
})

test('a label sits inside the picture, and goes away while the picture is zoomed in', async () => {
  render(
    <div style={{ display: 'flex', flexDirection: 'column', height: 256 }}>
      <ImagePreview
        url={imageOf(1000, 4000)}
        fileName="photo.heic"
        label={<span>JPEG</span>}
      />
    </div>,
  )
  const label = await screen.findByText('JPEG')
  const image = screen.getByRole('button', { name: 'photo.heic' })
  const photo = image.getBoundingClientRect()
  expect(label.getBoundingClientRect().right).toBeLessThanOrEqual(photo.right)
  expect(label.getBoundingClientRect().top).toBeGreaterThanOrEqual(photo.top)

  fireEvent.click(image)
  expect(screen.queryByText('JPEG')).toBeNull()
})
