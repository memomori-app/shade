import './print.css'
import { expect, onTestFinished, test } from 'vitest'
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
