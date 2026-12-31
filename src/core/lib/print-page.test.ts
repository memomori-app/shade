import { afterEach, expect, onTestFinished, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  openPrintPage,
  PRINT_WIDTH,
  WHOLE_PAGE_ATTR,
  type PrintPage,
} from '@memomori-app/shade/core/lib/print-page'

async function open(html = ''): Promise<PrintPage & { view: Window }> {
  const page = await openPrintPage('Trip plan')
  onTestFinished(page.remove)
  page.body.innerHTML = html
  return Object.assign(page, { view: page.body.ownerDocument.defaultView! })
}

function stubPrint(view: Window, during = () => {}) {
  view.print = vi.fn(() => {
    during()
    view.dispatchEvent(new Event('afterprint'))
  })
  return view.print
}

afterEach(() => {
  document.documentElement.style.removeProperty('color-scheme')
})

test('a dark app prints dark text on white', async () => {
  document.documentElement.style.colorScheme = 'dark'
  const page = await open(
    '<p style="color: light-dark(rgb(1, 2, 3), white)">a</p>',
  )

  const text = page.body.querySelector('p')!
  expect(page.view.getComputedStyle(text).color).toBe('rgb(1, 2, 3)')
  expect(page.view.getComputedStyle(page.body).backgroundColor).toBe(
    'rgb(255, 255, 255)',
  )
})

test('the page takes the styles of the app and prints in standards mode', async () => {
  const style = document.createElement('style')
  style.textContent = '.sample { color: rgb(4, 5, 6) }'
  document.head.append(style)
  onTestFinished(() => style.remove())

  const page = await open('<p class="sample">a</p>')
  await page.prepare()

  const text = page.body.querySelector('p')!
  expect(page.view.getComputedStyle(text).color).toBe('rgb(4, 5, 6)')
  expect(page.body.ownerDocument.compatMode).toBe('CSS1Compat')
})

test('the browser names the file after the app’s title, so the title changes while it prints', async () => {
  const shown = document.title
  const page = await open()
  let during = ''
  const print = stubPrint(page.view, () => {
    during = document.title
  })

  await page.print()

  expect(print).toHaveBeenCalledOnce()
  expect(during).toBe('Trip plan')
  expect(document.title).toBe(shown)
})

test('the keyboard works in the app again after printing', async () => {
  const button = document.createElement('button')
  document.body.append(button)
  onTestFinished(() => button.remove())
  const onKeyDown = vi.fn()
  document.addEventListener('keydown', onKeyDown)
  onTestFinished(() => document.removeEventListener('keydown', onKeyDown))
  const page = await open()
  stubPrint(page.view)

  await page.print()
  await userEvent.keyboard('a')
  expect(onKeyDown).toHaveBeenCalledTimes(1)

  button.focus()
  await page.print()
  expect(document.activeElement).toBe(button)
})

test('closed details open, even ones that share a name and could not open together', async () => {
  const page = await open(
    '<details name="a"><p>1</p></details><details name="a"><p>2</p></details>',
  )

  await page.prepare()

  expect(page.body.querySelectorAll('details[open]')).toHaveLength(2)
})

test('a table wider than the paper shrinks, and one that fits keeps its size', async () => {
  const page = await open(
    `<div><table><tr><td><div style="width: ${PRINT_WIDTH * 1.5}px">a</div></td></tr></table></div>
     <div><table><tr><td>b</td></tr></table></div>`,
  )

  await page.prepare()

  const [wide, narrow] = page.body.querySelectorAll('table')
  expect(Number(wide.style.zoom)).toBeGreaterThan(0.6)
  expect(Number(wide.style.zoom)).toBeLessThan(0.7)
  expect(narrow.style.zoom).toBe('')
})

test('a part that scrolls sideways on screen shrinks to fit the paper', async () => {
  const page = await open(
    `<div style="overflow-x: auto"><div style="width: ${PRINT_WIDTH * 1.25}px">a</div></div>`,
  )

  await page.prepare()

  const part = page.body.querySelector<HTMLElement>('div')!
  expect(Number(part.style.zoom)).toBeCloseTo(0.8, 1)
})

test('a wide table shrinks alone, not the scrolling page around it', async () => {
  const page = await open(
    `<main style="overflow-x: auto"><p>a</p><table><tr><td><div style="width: ${PRINT_WIDTH * 1.5}px">b</div></td></tr></table></main>`,
  )

  await page.prepare()

  expect(page.body.querySelector('main')!.style.zoom).toBe('')
  expect(page.body.querySelector('table')!.style.zoom).not.toBe('')
})

test('a WebP image becomes a JPEG, and a PNG stays as it is', async () => {
  const canvas = new OffscreenCanvas(9, 9)
  canvas.getContext('2d')!.fillRect(0, 0, 9, 9)
  const imageUrl = async (type: string) => {
    const url = URL.createObjectURL(await canvas.convertToBlob({ type }))
    onTestFinished(() => URL.revokeObjectURL(url))
    return url
  }
  const pngUrl = await imageUrl('image/png')
  const page = await open(
    `<img src="${await imageUrl('image/webp')}"><img src="${pngUrl}">`,
  )

  await page.prepare()

  const [webp, png] = page.body.querySelectorAll('img')
  expect(webp.src).toMatch(/^data:image\/jpeg/)
  expect(webp.naturalWidth).toBe(9)
  expect(png.src).toBe(pngUrl)
})

test('a picture of a whole page may fill the paper, whatever other rules say', async () => {
  const page = await open(`<div><img ${WHOLE_PAGE_ATTR}></div>`)

  await page.prepare()

  const img = page.body.querySelector('img')!
  expect(
    Number.parseFloat(page.view.getComputedStyle(img).maxHeight),
  ).toBeCloseTo(page.view.innerHeight * 0.82, 0)
})

test('a date in a table does not break at its hyphens', async () => {
  const page = await open(
    '<table><tr><td>2026-12-31</td><td>a well-made frame</td></tr></table>',
  )

  await page.prepare()

  const [date, text] = page.body.querySelectorAll('td')
  expect(date.style.whiteSpace).toBe('nowrap')
  expect(text.style.whiteSpace).toBe('')
})

test('a lazy image far down the page loads before the page prints', async () => {
  const page = await open(
    `<div style="height: 20000px"></div><img loading="lazy" src="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="7" height="7"/>')}">`,
  )

  await page.prepare()

  expect(page.body.querySelector('img')!.naturalWidth).toBe(7)
})
