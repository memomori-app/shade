import { useEffect, useRef, useState } from 'react'
import { withDirectoryPrefix } from '@memomori-app/shade/file/utils/directory-prefix'

function readFile(entry: FileSystemFileEntry): Promise<File> {
  return new Promise((resolve, reject) => entry.file(resolve, reject))
}

async function readDirectory(
  entry: FileSystemDirectoryEntry,
): Promise<FileSystemEntry[]> {
  const reader = entry.createReader()
  const entries: FileSystemEntry[] = []
  let batch: FileSystemEntry[]
  do {
    batch = await new Promise<FileSystemEntry[]>((resolve, reject) => {
      reader.readEntries(resolve, reject)
    })
    entries.push(...batch)
  } while (batch.length > 0)
  return entries
}

async function readAllFiles(entries: FileSystemEntry[]): Promise<File[]> {
  const nested = await Promise.all(
    entries.map(async (entry): Promise<File[]> => {
      if (entry.isFile) {
        const raw = await readFile(entry as FileSystemFileEntry)
        const relativePath = entry.fullPath.replace(/^\//, '')
        return [
          relativePath !== raw.name
            ? new File([raw], relativePath, {
                type: raw.type,
                lastModified: raw.lastModified,
              })
            : raw,
        ]
      }
      if (entry.isDirectory) {
        return readAllFiles(
          await readDirectory(entry as FileSystemDirectoryEntry),
        )
      }
      return []
    }),
  )
  return nested.flat()
}

async function filesFromEntries(
  entries: FileSystemEntry[],
  files: File[],
): Promise<File[]> {
  try {
    return await readAllFiles(entries)
  } catch {
    return files
  }
}

export type FileDrop = 'dragging' | 'reading'

export function useFileDrop(
  upload: ((files: File[]) => void) | undefined,
  directoryPath?: string,
): FileDrop | null {
  const [dragging, setDragging] = useState(false)
  const [reading, setReading] = useState(0)
  const target = useRef({ upload, directoryPath })
  target.current = { upload, directoryPath }
  const enabled = upload !== undefined

  useEffect(() => {
    if (!enabled) return
    let dragTarget: EventTarget | null = null
    let ownDrag = false
    let source: EventTarget | null = null

    function carriesFiles(e: DragEvent) {
      return !ownDrag && e.dataTransfer?.types.includes('Files') === true
    }

    function start(e: DragEvent) {
      ownDrag = true
      source?.removeEventListener('dragend', stop)
      source = e.target
      source?.addEventListener('dragend', stop)
    }

    function stop() {
      source?.removeEventListener('dragend', stop)
      source = null
      dragTarget = null
      ownDrag = false
      setDragging(false)
    }

    function enter(e: DragEvent) {
      e.preventDefault()
      dragTarget = e.target
      setDragging(true)
    }

    function handleDragEnter(e: DragEvent) {
      if (carriesFiles(e)) enter(e)
    }

    function handleDragLeave(e: DragEvent) {
      if (e.target === dragTarget) stop()
    }

    function handleDragOver(e: DragEvent) {
      if (!carriesFiles(e)) return
      enter(e)
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'
    }

    async function handleDrop(e: DragEvent) {
      const accepted = carriesFiles(e)
      const dataTransfer = e.dataTransfer
      stop()
      if (!accepted || !dataTransfer) return
      e.preventDefault()
      const { upload, directoryPath } = target.current
      let files = Array.from(dataTransfer.files)
      const entries = Array.from(dataTransfer.items)
        .map((item) => item.webkitGetAsEntry?.())
        .filter((entry): entry is FileSystemEntry => entry != null)
      if (entries.some((entry) => entry.isDirectory)) {
        setReading((count) => count + 1)
        files = await filesFromEntries(entries, files)
        setReading((count) => count - 1)
      }
      if (files.length === 0) return
      upload?.(files.map((f) => withDirectoryPrefix(f, directoryPath)))
    }

    window.addEventListener('dragstart', start, true)
    window.addEventListener('dragenter', handleDragEnter, true)
    window.addEventListener('dragleave', handleDragLeave, true)
    window.addEventListener('dragover', handleDragOver, true)
    window.addEventListener('drop', handleDrop, true)
    window.addEventListener('dragend', stop, true)
    return () => {
      window.removeEventListener('dragstart', start, true)
      window.removeEventListener('dragenter', handleDragEnter, true)
      window.removeEventListener('dragleave', handleDragLeave, true)
      window.removeEventListener('dragover', handleDragOver, true)
      window.removeEventListener('drop', handleDrop, true)
      window.removeEventListener('dragend', stop, true)
      source?.removeEventListener('dragend', stop)
    }
  }, [enabled])

  if (reading > 0) return 'reading'
  return dragging ? 'dragging' : null
}
