import { useEffect, useRef, useState } from 'react'
import {
  useDropTarget,
  type DropTarget,
} from '@memomori-app/shade/file/hooks/use-drop-target'
import { carriesFiles } from '@memomori-app/shade/core/lib/file-drag'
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

export type FileDrop = { target: DropTarget | null; reading: boolean }

export function useFileDrop(
  upload: ((files: File[]) => void) | undefined,
  { onOpenDirectory }: { onOpenDirectory?: (directory: string) => void } = {},
): FileDrop {
  const [reading, setReading] = useState(0)
  const ownDrag = useRef(false)

  useEffect(() => {
    let source: EventTarget | null = null

    function stop() {
      source?.removeEventListener('dragend', stop)
      source = null
      ownDrag.current = false
    }

    function start(event: DragEvent) {
      stop()
      ownDrag.current = true
      source = event.target
      source?.addEventListener('dragend', stop)
    }

    window.addEventListener('dragstart', start, true)
    window.addEventListener('dragend', stop, true)
    return () => {
      window.removeEventListener('dragstart', start, true)
      window.removeEventListener('dragend', stop, true)
      stop()
    }
  }, [])

  async function handleDrop(event: DragEvent, directory: string) {
    const { dataTransfer } = event
    if (!upload || !dataTransfer) return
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
    upload(files.map((file) => withDirectoryPrefix(file, directory)))
  }

  const target = useDropTarget(
    upload && {
      effect: 'copy',
      carries: (event) => !ownDrag.current && carriesFiles(event),
      onDrop: (event, directory) => void handleDrop(event, directory),
      onOpenDirectory,
    },
  )

  return { target, reading: reading > 0 }
}
