import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { ModelPreview } from '@memomori-app/shade/file/components/organisms/model-preview'
import { modelPicture } from '@memomori-app/shade/file/lib/model-view'
import { modelFailures } from '@memomori-app/shade/file/test-fixtures/media-failures'
import {
  modelBytes,
  modelUrl,
} from '@memomori-app/shade/file/test-fixtures/model'
import {
  binaryStl,
  obj,
  ply,
  textStl,
  threeMf,
} from '@memomori-app/shade/file/test-fixtures/model-files'
import '../../../../test-styles.css'

function show(props: Partial<Parameters<typeof ModelPreview>[0]> = {}) {
  render(
    <div style={{ display: 'flex', width: 480, height: 320 }}>
      <ModelPreview
        url={modelUrl()}
        fileName="chair.glb"
        failures={modelFailures}
        {...props}
      />
    </div>,
  )
}

async function drawn() {
  const model = await screen.findByRole('application')
  await waitFor(() => expect(model.getAttribute('aria-busy')).toBe('false'), {
    timeout: 10_000,
  })
  return { model, canvas: model.querySelector('canvas')! }
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

function shapeIn(canvas: HTMLCanvasElement) {
  const size = 24
  const copy = document.createElement('canvas')
  copy.width = copy.height = size
  const context = copy.getContext('2d')!
  context.drawImage(canvas, 0, 0, size, size)
  const { data } = context.getImageData(0, 0, size, size)
  return [...data]
    .filter((_, index) => index % 4 === 3)
    .map((alpha) => (alpha > 127 ? '#' : '.'))
    .join('')
}

async function pictured(bytes: ArrayBuffer) {
  const image = new Image()
  image.src = await modelPicture(bytes, { width: 100, height: 100 })
  await image.decode()
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')!
  context.drawImage(image, 0, 0)
  return (x: number, y: number) => context.getImageData(x, y, 1, 1).data
}

test('a picture of a model shows it in its own color, in the middle', async () => {
  const at = await pictured(modelBytes())

  const [red, green, , alpha] = at(50, 50)
  expect(alpha).toBe(255)
  expect(red).toBeGreaterThan(green * 2)
  expect(at(1, 1)[3]).toBe(0)
})

test.each([
  ['text STL', textStl()],
  ['binary STL', binaryStl()],
  ['3MF', threeMf()],
  ['OBJ', obj()],
  ['PLY', ply()],
])('a tall board in a %s file stands up, lit', async (_format, bytes) => {
  const at = await pictured(bytes)

  for (const y of [25, 50, 75]) expect(at(50, y)[3]).toBe(255)
  for (const x of [25, 75]) expect(at(x, 50)[3]).toBe(0)
  expect(at(50, 50)[0]).toBeGreaterThan(60)
})

test.each([
  ['3MF', threeMf()],
  ['OBJ', obj({ color: '1 0.1 0.1' })],
  ['PLY', ply()],
])('a %s file keeps its colors', async (_format, bytes) => {
  const [red, green] = (await pictured(bytes))(50, 50)

  expect(red).toBeGreaterThan(green * 2)
})

test('a PLY file without faces shows its points', async () => {
  const at = await pictured(ply({ faces: false }))
  const pixels = Array.from({ length: 100 }, (_, y) =>
    Array.from({ length: 100 }, (_, x) => at(x, y)),
  ).flat()

  expect(at(50, 50)[3]).toBe(0)
  expect(pixels.some(([red, green]) => red > green * 2)).toBe(true)
})

test('a link that ran out is signed again', async () => {
  const refreshUrl = vi.fn(async () => modelUrl())
  show({ url: '/gone-model-link', refreshUrl })

  await drawn()
  expect(refreshUrl).toHaveBeenCalledTimes(1)
})

test('a model that stops loading can be tried again', async () => {
  const refreshUrl = vi
    .fn<() => Promise<string | undefined>>()
    .mockResolvedValueOnce(undefined)
    .mockResolvedValue(modelUrl())
  show({ url: 'blob:gone', refreshUrl })

  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))
  await drawn()
})

test('a broken model says so, without a retry that could not help', async () => {
  show({ url: URL.createObjectURL(new Blob(['not a model at all, sorry'])) })

  expect(await screen.findByText(modelFailures.unreadable.title)).toBeTruthy()
  expect(screen.queryByRole('button')).toBeNull()
})

test('a model with a corner that is no number says so, not an empty picture', async () => {
  const bytes = new TextEncoder().encode('v 0 0 0\nv 1 x 0\nv 1 1 0\nf 1 2 3')
  await expect(
    modelPicture(bytes.buffer, { width: 10, height: 10 }),
  ).rejects.toThrow('unreadable')
})

test('the wheel scrolls the note around a model, and zooms with Ctrl', async () => {
  show({ embedded: true })
  const { canvas } = await drawn()
  const wheel = (ctrlKey: boolean) =>
    fireEvent.wheel(canvas, { deltaY: 100, ctrlKey })

  expect(wheel(false)).toBe(true)
  expect(wheel(true)).toBe(false)
})

test('only a model that moves can be paused', async () => {
  show({ url: modelUrl({ animated: true }) })
  await drawn()

  fireEvent.click(await screen.findByRole('button', { name: 'Pause' }))
  expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy()
})

test('a model whose drawing the browser dropped can be shown again', async () => {
  show()
  const { canvas } = await drawn()
  canvas.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext()

  expect(await screen.findByText(modelFailures.lost.title)).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  await drawn()
})

test('a model keeps turning past its top, and comes back around', async () => {
  show({ url: URL.createObjectURL(new Blob([ply()])) })
  const { canvas } = await drawn()
  const turned = async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Rotate up' }))
    let shape = ''
    for (let frame = 0; frame < 20; frame++) {
      await nextFrame()
      const drawn = shapeIn(canvas)
      if (drawn.includes('#')) shape = drawn
    }
    return shape
  }
  const views = []
  for (let turn = 0; turn < 5; turn++) views.push(await turned())

  for (let turn = 1; turn < 5; turn++)
    expect(views[turn]).not.toBe(views[turn - 1])
  expect(views[4]).toBe(views[0])
})

test('Space pauses a model that moves', async () => {
  show({ url: modelUrl({ animated: true }) })
  const { model } = await drawn()

  fireEvent.keyDown(model, { key: ' ' })
  expect(await screen.findByRole('button', { name: 'Play' })).toBeTruthy()
})
