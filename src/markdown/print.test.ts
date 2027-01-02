import '@memomori-app/charon/charon.css'
import './print.css'
import { expect, onTestFinished, test } from 'vitest'
import { renderToHtml } from '@memomori-app/charon/parser'
import {
  openPrintPage,
  PRINT_WIDTH,
} from '@memomori-app/shade/core/lib/print-page'

test('a formula wider than the paper shrinks to fit it', async () => {
  const page = await openPrintPage('note')
  onTestFinished(page.remove)
  page.body.innerHTML = `<div class="charon"><span class="katex-display" style="display: block"><span style="display: inline-block; width: ${PRINT_WIDTH * 1.25}px">a</span></span></div>`

  await page.prepare()

  const formula = page.body.querySelector<HTMLElement>('.katex-display')!
  expect(Number(formula.style.zoom)).toBeCloseTo(0.8, 1)
  expect(page.body.scrollWidth).toBe(page.body.clientWidth)
})

test('a slider and a row that scrolls sideways print whole, at full size', async () => {
  const page = await openPrintPage('note')
  onTestFinished(page.remove)
  page.body.innerHTML = `<div class="charon">${await renderToHtml(
    [
      '::: slider height="small"',
      ...['one', 'two', 'three'].flatMap((slide) => [
        '::: slide',
        slide,
        ':::',
      ]),
      ':::',
      '',
      '::: stack direction="horizontal" wrap="false"',
      ...['four', 'five', 'six'].flatMap((item) => [
        '::: item',
        `${item} `.repeat(30),
        ':::',
      ]),
      ':::',
    ].join('\n'),
  )}</div>`

  await page.prepare()

  const parts = [
    ...page.body.querySelectorAll<HTMLElement>('.layout-slide, .layout-item'),
  ]
  expect(parts).toHaveLength(6)
  for (const part of parts) {
    const { left, right } = part.getBoundingClientRect()
    expect(left).toBeGreaterThanOrEqual(0)
    expect(right).toBeLessThanOrEqual(PRINT_WIDTH)
  }
  expect(page.body.querySelector('[style*=zoom]')).toBeNull()
})
