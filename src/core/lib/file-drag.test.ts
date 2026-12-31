import { expect, test } from 'vitest'
import { trackOwnDrag } from '@memomori-app/shade/core/lib/file-drag'

test('a drag that began in the page ends even when its row is gone', () => {
  const drag = trackOwnDrag()
  const row = document.createElement('div')
  document.body.append(row)

  row.dispatchEvent(new DragEvent('dragstart', { bubbles: true }))
  expect(drag.active()).toBe(true)

  row.remove()
  row.dispatchEvent(new DragEvent('dragend', { bubbles: true }))
  expect(drag.active()).toBe(false)
  drag.stop()
})

test('a drag that the page cancels never counts as one', () => {
  const drag = trackOwnDrag()
  const cell = document.createElement('div')
  cell.addEventListener('dragstart', (event) => event.preventDefault())
  document.body.append(cell)

  cell.dispatchEvent(
    new DragEvent('dragstart', { bubbles: true, cancelable: true }),
  )
  expect(drag.active()).toBe(false)
  cell.remove()
  drag.stop()
})
