import { describe, test, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ImageThumbnail } from '@memomori-app/shade/file/components/molecules/image-thumbnail'

const sampleBlurhash = 'L9AS}j%2Rj%M~q%MWBay00ofs:WB'
const PLACEHOLDER = 'img[aria-hidden="true"]'

describe('ImageThumbnail', () => {
  test('renders the blurhash when only blurhash is provided', () => {
    const { container } = render(
      <ImageThumbnail
        thumbnailUrl={null}
        blurhash={sampleBlurhash}
        fallbackExtension=".png"
        alt="example"
      />,
    )
    expect(container.querySelector(PLACEHOLDER)).toBeTruthy()
    expect(screen.queryByAltText('example')).toBeNull()
  })

  test('falls back to file icon when neither thumbnail nor blurhash present', () => {
    const { container } = render(
      <ImageThumbnail
        thumbnailUrl={null}
        blurhash={null}
        fallbackExtension=".png"
        alt="example"
      />,
    )
    expect(screen.queryByAltText('example')).toBeNull()
    expect(container.querySelector(PLACEHOLDER)).toBeNull()
    expect(container.querySelector('svg')).toBeTruthy()
  })

  test('the blurhash stands in until the image has loaded', () => {
    const { container } = render(
      <ImageThumbnail
        thumbnailUrl="/thumb.webp"
        blurhash={sampleBlurhash}
        fallbackExtension=".png"
        alt="example"
      />,
    )
    expect(container.querySelector(PLACEHOLDER)).toBeTruthy()
    expect((screen.getByAltText('example') as HTMLImageElement).src).toContain(
      '/thumb.webp',
    )
  })

  test('the blurhash goes once the image has loaded, or it would show beside an image that does not fill the box', () => {
    const { container } = render(
      <ImageThumbnail
        thumbnailUrl="/thumb.webp"
        blurhash={sampleBlurhash}
        fallbackExtension=".png"
        alt="example"
      />,
    )

    fireEvent.load(screen.getByAltText('example'))

    expect(container.querySelector(PLACEHOLDER)).toBeNull()
    expect(screen.getByAltText('example')).toBeTruthy()
  })

  test('the blurhash stays when the image fails', () => {
    const { container } = render(
      <ImageThumbnail
        thumbnailUrl="/thumb.webp"
        blurhash={sampleBlurhash}
        fallbackExtension=".png"
        alt="example"
      />,
    )

    fireEvent.error(screen.getByAltText('example'))

    expect(container.querySelector(PLACEHOLDER)).toBeTruthy()
  })

  test('a new thumbnail url starts over: it loads behind the blurhash even after the old one failed or loaded', () => {
    const thumbnail = (url: string) => (
      <ImageThumbnail
        thumbnailUrl={url}
        blurhash={sampleBlurhash}
        fallbackExtension=".png"
        alt="example"
      />
    )
    const view = render(thumbnail('/old.webp'))
    fireEvent.error(screen.getByAltText('example'))

    view.rerender(thumbnail('/new.webp'))
    expect(screen.getByAltText('example').getAttribute('src')).toBe('/new.webp')
    fireEvent.load(screen.getByAltText('example'))
    expect(view.container.querySelector(PLACEHOLDER)).toBeNull()

    view.rerender(thumbnail('/newer.webp'))
    expect(view.container.querySelector(PLACEHOLDER)).toBeTruthy()
  })
})
