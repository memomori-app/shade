import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import {
  useDropTarget,
  type DropTarget,
} from '@memomori-app/shade/file/hooks/use-drop-target'
import {
  useDropNotice,
  type DropNotice,
} from '@memomori-app/shade/file/hooks/use-drop-notice'

beforeEach(() => void vi.useFakeTimers())
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

let target: DropTarget | null = null
let notice: DropNotice | null = null
const onDrop = vi.fn()
const onOpenDirectory = vi.fn()
const onMenu = vi.fn()

function Page() {
  notice = useDropNotice()
  target = useDropTarget({
    effect: 'copy',
    carries: () => true,
    onDrop: (_event, directory) => onDrop(directory),
    onOpenDirectory,
  })
  return (
    <>
      <div data-drop-pane="" data-drop-directory="house" data-testid="list">
        <button
          data-drop-menu=""
          data-testid="name"
          type="button"
          aria-expanded="false"
          onClick={(event) => {
            onMenu()
            const menu = event.currentTarget
            const open = menu.getAttribute('aria-expanded') === 'true'
            menu.setAttribute('aria-expanded', String(!open))
          }}
        />
        <div
          data-drop-directory="house/rooms"
          data-drop-open=""
          data-testid="folder"
        />
      </div>
      <div data-drop-blocked="Unlock the note" data-testid="note" />
      <div data-drop-notice="Add to a.md" data-testid="text">
        <div
          contentEditable
          suppressContentEditableWarning
          data-testid="editor"
        />
      </div>
      <div data-testid="rail" />
      <div role="menu" data-testid="menu">
        <div role="menuitem" data-drop-directory="" data-testid="above" />
      </div>
    </>
  )
}

function setup() {
  vi.clearAllMocks()
  const view = render(<Page />)
  return (type: string, id: string, at = { x: 0, y: 0 }) => {
    const event = new DragEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: at.x,
      clientY: at.y,
    })
    Object.defineProperty(event, 'dataTransfer', {
      value: { types: ['Files'], dropEffect: 'copy' },
    })
    act(() => void view.getByTestId(id).dispatchEvent(event))
    return event
  }
}

const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms))

test('the innermost folder takes the drop, and the list takes the rest', () => {
  const fire = setup()

  fire('dragover', 'folder')
  expect(target?.directory).toBe('house/rooms')
  fire('drop', 'folder')
  fire('drop', 'list')

  expect(onDrop.mock.calls).toEqual([['house/rooms'], ['house']])
})

test('holding still over a folder opens it, and does not go on opening what appears there', () => {
  const fire = setup()

  fire('dragover', 'folder')
  wait(800)
  expect(onOpenDirectory).not.toHaveBeenCalled()
  wait(200)
  expect(onOpenDirectory).toHaveBeenCalledWith('house/rooms')

  fire('dragover', 'folder')
  wait(1000)
  expect(onOpenDirectory).toHaveBeenCalledTimes(1)

  fire('dragover', 'folder', { x: 30, y: 0 })
  wait(1000)
  expect(onOpenDirectory).toHaveBeenCalledTimes(2)
})

test('passing over a folder does not open it', () => {
  const fire = setup()

  fire('dragover', 'folder')
  wait(500)
  fire('dragover', 'list')
  wait(1000)

  expect(onOpenDirectory).not.toHaveBeenCalled()
})

test('holding over the folder name opens its menu', () => {
  const fire = setup()

  fire('dragover', 'name')
  wait(400)

  expect(onMenu).toHaveBeenCalledTimes(1)
})

test('the menu stays open on the way to its folders, and closes when the pointer goes elsewhere', () => {
  const fire = setup()
  const isOpen = () =>
    document.querySelector('[data-drop-menu]')?.ariaExpanded === 'true'

  fire('dragover', 'name')
  wait(400)
  fire('dragover', 'list')
  wait(200)
  fire('dragover', 'menu')
  wait(1000)
  fire('dragover', 'above')
  expect(isOpen()).toBe(true)
  expect(target?.directory).toBe('')

  fire('dragover', 'list')
  wait(400)
  expect(isOpen()).toBe(false)
})

test('a blocked target says why and takes nothing', () => {
  const fire = setup()

  const over = fire('dragover', 'note')
  expect(notice).toMatchObject({ text: 'Unlock the note', blocked: true })
  const drop = fire('drop', 'note')

  expect(over.dataTransfer?.dropEffect).toBe('none')
  expect(notice).toBeNull()
  expect(drop.defaultPrevented).toBe(true)
  expect(onDrop).not.toHaveBeenCalled()
})

test('a drop that misses every target is refused, so the browser does not open the file', () => {
  const fire = setup()

  const over = fire('dragover', 'rail')

  expect(over.defaultPrevented).toBe(true)
  expect(over.dataTransfer?.dropEffect).toBe('none')
  expect(fire('drop', 'rail').defaultPrevented).toBe(true)
  expect(target).toBeNull()
})

test('an editor keeps the files it takes, and the label names it', () => {
  const fire = setup()

  const over = fire('dragover', 'editor')

  expect(over.defaultPrevented).toBe(false)
  expect(notice).toMatchObject({ text: 'Add to a.md', blocked: false })
  expect(target).toBeNull()
})
