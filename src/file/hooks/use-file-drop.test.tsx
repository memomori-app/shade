import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { useFileDrop } from '@memomori-app/shade/file/hooks/use-file-drop'

afterEach(() => {
  cleanup()
  document.body.replaceChildren()
  delete document.body.dataset.dropDirectory
})

function useBodyDrop(upload: (files: File[]) => void, directory = '') {
  document.body.dataset.dropDirectory = directory
  const { target, reading } = useFileDrop(upload)
  if (reading) return 'reading'
  return target ? 'dragging' : null
}

type DragInit = {
  files?: File[]
  types?: string[]
  relatedTarget?: EventTarget | null
  items?: unknown[]
  target?: EventTarget
}

function fire(
  type: string,
  {
    files = [],
    types,
    relatedTarget = null,
    items,
    target = document.body,
  }: DragInit = {},
) {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'dataTransfer', {
    value: {
      types: types ?? ['Files'],
      files,
      items: items ?? files.map(() => ({})),
      dropEffect: '',
    },
  })
  Object.defineProperty(event, 'relatedTarget', { value: relatedTarget })
  act(() => {
    target.dispatchEvent(event)
  })
  return event
}

function setup(directoryPath?: string) {
  const upload = vi.fn()
  const { result } = renderHook(() => useBodyDrop(upload, directoryPath))
  return { result, upload }
}

describe('useFileDrop', () => {
  test('stays active while the pointer crosses nested elements, and ends when it leaves the window', () => {
    const { result } = setup()

    const child = document.body.appendChild(document.createElement('div'))
    fire('dragenter')
    expect(result.current).toBe('dragging')

    fire('dragenter', { target: child })
    fire('dragleave')
    expect(result.current).toBe('dragging')

    fire('dragleave', { target: child })
    expect(result.current).toBeNull()
  })

  test('shows the overlay when dragover is the first observed file event', () => {
    const { result } = setup()

    const event = fire('dragover')

    expect(result.current).toBe('dragging')
    expect(event.defaultPrevented).toBe(true)
    expect((event as DragEvent).dataTransfer?.dropEffect).toBe('copy')
  })

  test('observes file drags over children that stop event propagation', async () => {
    const { result, upload } = setup()
    const child = document.body.appendChild(document.createElement('div'))
    for (const type of ['dragenter', 'dragover', 'drop']) {
      child.addEventListener(type, (event) => event.stopPropagation())
    }

    fire('dragenter', { target: child })
    expect(result.current).toBe('dragging')
    expect(fire('dragover', { target: child }).defaultPrevented).toBe(true)

    await drop({ target: child, files: [new File(['a'], 'a.txt')] })

    expect(result.current).toBeNull()
    expect(upload).toHaveBeenCalledTimes(1)
  })

  test('clears the overlay when the browser omits drag data on exit', () => {
    const { result } = setup()
    fire('dragenter')

    fire('dragleave', { types: [] })

    expect(result.current).toBeNull()
  })

  test('claims a file drag that names other flavours beside the files', () => {
    const { result } = setup()

    const event = fire('dragenter', { types: ['text/uri-list', 'Files'] })

    expect(result.current).toBe('dragging')
    expect(event.defaultPrevented).toBe(true)
  })

  test.each([
    ['a source that lists nothing', []],
    ['a link from another window', ['text/uri-list', 'text/plain']],
    ['text from another app', ['text/plain']],
  ])('refuses a drag that carries no files: %s', (_label, types) => {
    const { result, upload } = setup()

    for (const type of ['dragenter', 'dragover', 'drop']) {
      const event = fire(type, { types })
      expect(event.defaultPrevented).toBe(false)
      expect(result.current).toBeNull()
    }
    expect(upload).not.toHaveBeenCalled()
  })

  test('ignores a drag that started inside the page', () => {
    const { result } = setup()
    fire('dragstart', { types: ['application/x-shade-move'] })

    fire('dragenter', { types: ['application/x-shade-move'] })

    expect(result.current).toBeNull()
  })

  test('ignores a text selection dragged inside the page', () => {
    const { result } = setup()
    fire('dragstart', { types: ['text/plain', 'text/html'] })

    fire('dragenter', { types: ['text/plain', 'text/html'] })

    expect(result.current).toBeNull()
  })

  test('notices a foreign drag once an in-page drag has ended', () => {
    const { result } = setup()
    fire('dragstart')
    fire('dragenter')
    fire('dragend')

    fire('dragenter')

    expect(result.current).toBe('dragging')
  })

  test('claims a file drag that follows an in-page drag whose source the list unmounted', () => {
    const { result } = setup()
    const row = document.body.appendChild(document.createElement('div'))
    fire('dragstart', { target: row })
    row.remove()
    fire('dragend', { target: row })

    const over = fire('dragover')

    expect(over.defaultPrevented).toBe(true)
    expect(result.current).toBe('dragging')
  })

  test('leaves row-move drags to the row handlers', () => {
    const { upload } = setup()
    fire('dragstart', { types: ['application/x-shade-move'] })

    const over = fire('dragover', { types: ['application/x-shade-move'] })
    const dropped = fire('drop', { types: ['application/x-shade-move'] })

    expect(over.defaultPrevented).toBe(false)
    expect(dropped.defaultPrevented).toBe(false)
    expect(upload).not.toHaveBeenCalled()
  })

  test('a drop beside every folder is refused, so the browser does not open the file', () => {
    const { upload } = setup()
    delete document.body.dataset.dropDirectory

    expect(fire('dragover').defaultPrevented).toBe(true)
    const dropped = fire('drop', { files: [new File(['a'], 'a.txt')] })

    expect(dropped.defaultPrevented).toBe(true)
    expect(upload).not.toHaveBeenCalled()
  })

  test('claims the drop so the browser does not open the file, and uploads it under the current directory', async () => {
    const { result, upload } = setup('work/notes')
    fire('dragenter')

    const dropped = fire('drop', { files: [new File(['a'], 'a.txt')] })
    await act(async () => {})

    expect(dropped.defaultPrevented).toBe(true)
    expect(result.current).toBeNull()
    expect(upload).toHaveBeenCalledTimes(1)
    expect(upload.mock.calls[0][0].map((f: File) => f.name)).toEqual([
      'work/notes/a.txt',
    ])
  })
})

function fileEntry(fullPath: string, contents = 'x') {
  const name = fullPath.split('/').pop()!
  return {
    isFile: true,
    isDirectory: false,
    fullPath,
    file: (resolve: (f: File) => void) => resolve(new File([contents], name)),
  }
}

function dirEntry(fullPath: string, batches: unknown[][]) {
  const queue = [...batches, []]
  return {
    isFile: false,
    isDirectory: true,
    fullPath,
    createReader: () => ({
      readEntries: (resolve: (e: unknown[]) => void) =>
        resolve(queue.shift() ?? []),
    }),
  }
}

const asItem = (entry: unknown) => ({ webkitGetAsEntry: () => entry })

async function drop(init: DragInit) {
  fire('drop', init)
  await act(async () => {})
}

describe('useFileDrop directory drops', () => {
  test('walks a dropped directory and keeps every nested path', async () => {
    const { upload } = setup()
    const tree = dirEntry('/notes', [
      [
        fileEntry('/notes/a.md'),
        dirEntry('/notes/deep', [[fileEntry('/notes/deep/b.md')]]),
      ],
    ])

    await drop({ files: [], items: [asItem(tree)] })

    expect(upload.mock.calls[0][0].map((f: File) => f.name)).toEqual([
      'notes/a.md',
      'notes/deep/b.md',
    ])
  })

  test('keeps reading until a batch comes back empty', async () => {
    const { upload } = setup()
    const tree = dirEntry('/notes', [
      [fileEntry('/notes/a.md')],
      [fileEntry('/notes/b.md')],
    ])

    await drop({ files: [], items: [asItem(tree)] })

    expect(upload.mock.calls[0][0].map((f: File) => f.name)).toEqual([
      'notes/a.md',
      'notes/b.md',
    ])
  })

  test('says it is reading while a dropped folder is walked', async () => {
    const { result, upload } = setup()
    let finishRead!: (file: File) => void
    const slowFile = {
      ...fileEntry('/folder/note.md'),
      file: (resolve: (file: File) => void) => {
        finishRead = resolve
      },
    }

    await drop({ items: [asItem(dirEntry('/folder', [[slowFile]]))] })
    expect(result.current).toBe('reading')

    await act(async () => finishRead(new File(['draft'], 'note.md')))
    expect(result.current).toBeNull()
    expect(upload).toHaveBeenCalledOnce()
  })

  test('stays reading until every folder dropped in a row has been walked', async () => {
    const { result } = setup()
    const finishes: ((file: File) => void)[] = []
    const slowFolder = (name: string) =>
      dirEntry(`/${name}`, [
        [
          {
            ...fileEntry(`/${name}/note.md`),
            file: (resolve: (file: File) => void) => {
              finishes.push(resolve)
            },
          },
        ],
      ])

    await drop({ items: [asItem(slowFolder('one'))] })
    await drop({ items: [asItem(slowFolder('two'))] })
    await act(async () => finishes[0](new File(['a'], 'note.md')))
    expect(result.current).toBe('reading')

    await act(async () => finishes[1](new File(['b'], 'note.md')))
    expect(result.current).toBeNull()
  })

  test('an unreadable directory still uploads the plain files dropped with it', async () => {
    const { upload } = setup()
    const broken = {
      isFile: false,
      isDirectory: true,
      fullPath: '/broken',
      createReader: () => ({
        readEntries: (_: unknown, reject: (e: unknown) => void) =>
          reject(new Error('nope')),
      }),
    }
    const plain = new File(['a'], 'plain.txt')

    await drop({
      files: [plain],
      items: [asItem(broken), asItem(fileEntry('/plain.txt'))],
    })

    expect(upload.mock.calls[0][0].map((f: File) => f.name)).toEqual([
      'plain.txt',
    ])
  })

  test('a drop of plain files never touches the entry walker', async () => {
    const { upload } = setup()
    const entry = fileEntry('/a.txt')
    const spy = vi.spyOn(entry, 'file')

    await drop({ files: [new File(['a'], 'a.txt')], items: [asItem(entry)] })

    expect(spy).not.toHaveBeenCalled()
    expect(upload.mock.calls[0][0].map((f: File) => f.name)).toEqual(['a.txt'])
  })

  test('items without an entry API are ignored', async () => {
    const { upload } = setup()

    await drop({ files: [new File(['a'], 'a.txt')], items: [{}] })

    expect(upload).toHaveBeenCalledTimes(1)
  })

  test('an empty directory uploads nothing at all', async () => {
    const { upload } = setup()

    await drop({ files: [], items: [asItem(dirEntry('/empty', []))] })

    expect(upload).not.toHaveBeenCalled()
  })

  test('a drop with no files at all is ignored', async () => {
    const { upload } = setup()

    await drop({ files: [] })

    expect(upload).not.toHaveBeenCalled()
  })
})

describe('useFileDrop upload target', () => {
  test('a folder scan keeps the directory where the drop began', async () => {
    const firstUpload = vi.fn()
    const nextUpload = vi.fn()
    let finishRead!: (file: File) => void
    const slowFile = {
      ...fileEntry('/folder/note.md'),
      file: (resolve: (file: File) => void) => {
        finishRead = resolve
      },
    }
    const { rerender } = renderHook(
      ({ upload, path }) => useBodyDrop(upload, path),
      { initialProps: { upload: firstUpload, path: 'first' } },
    )
    fire('drop', { items: [asItem(dirEntry('/folder', [[slowFile]]))] })
    await act(async () => {})

    rerender({ upload: nextUpload, path: 'second' })
    await act(async () => finishRead(new File(['draft'], 'note.md')))

    expect(nextUpload).not.toHaveBeenCalled()
    expect(firstUpload).toHaveBeenCalledOnce()
    expect(firstUpload.mock.calls[0][0][0].name).toBe('first/folder/note.md')
  })

  test('changing directory mid-drag keeps the drag alive and lands the drop in the new one', async () => {
    const upload = vi.fn()
    const { result, rerender } = renderHook(
      ({ directoryPath }: { directoryPath: string }) =>
        useBodyDrop(upload, directoryPath),
      { initialProps: { directoryPath: 'old' } },
    )
    const child = document.body.appendChild(document.createElement('div'))
    fire('dragenter')
    fire('dragenter', { target: child })

    rerender({ directoryPath: 'new' })
    fire('dragleave')
    expect(result.current).toBe('dragging')

    await drop({ files: [new File(['a'], 'a.txt')] })

    expect(upload.mock.calls[0][0].map((f: File) => f.name)).toEqual([
      'new/a.txt',
    ])
  })
})
