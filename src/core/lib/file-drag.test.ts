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
