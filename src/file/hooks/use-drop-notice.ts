import { useEffect, useState } from 'react'
import {
  carriesFiles,
  dropPointOf,
  elementOf,
  NOTICE_TARGET,
  type DropPoint,
} from '@memomori-app/shade/core/lib/file-drag'

const TAKES_FILES = 'input[type="file"], [contenteditable="true"]'

export type DropNotice = DropPoint & { text: string; blocked: boolean }

function noticeOf(target: EventTarget | null): DropNotice | null {
  const element = elementOf(target)?.closest<HTMLElement>(
    `[data-drop-directory], ${NOTICE_TARGET}`,
  )
  const { dropNotice, dropBlocked } = element?.dataset ?? {}
  const text = dropBlocked ?? dropNotice
  if (!element || text === undefined) return null
  return { ...dropPointOf(element), text, blocked: dropBlocked !== undefined }
}

export function useDropNotice(): DropNotice | null {
  const [notice, setNotice] = useState<DropNotice | null>(null)

  useEffect(() => {
    let entered: EventTarget | null = null
    let ownDrag = false

    function stop() {
      entered = null
      ownDrag = false
      setNotice(null)
    }

    function start() {
      ownDrag = true
    }

    function over(event: DragEvent) {
      if (ownDrag || !carriesFiles(event)) return
      entered = event.target
      const next = noticeOf(event.target)
      setNotice((current) =>
        current?.text === next?.text &&
        current?.left === next?.left &&
        current?.bottom === next?.bottom
          ? current
          : next,
      )
    }

    function leave(event: DragEvent) {
      if (event.target === entered) stop()
    }

    function refuse(event: DragEvent) {
      if (event.defaultPrevented || !carriesFiles(event)) return
      const element = elementOf(event.target)
      const taken = element?.closest(TAKES_FILES)
      const blocked = element?.closest('[data-drop-blocked]')
      if (taken instanceof HTMLInputElement) return
      if (taken && !blocked && event.type === 'dragover') return
      event.preventDefault()
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'none'
    }

    window.addEventListener('dragstart', start, true)
    window.addEventListener('dragend', stop, true)
    window.addEventListener('dragover', over, true)
    window.addEventListener('dragleave', leave, true)
    window.addEventListener('drop', stop, true)
    window.addEventListener('dragover', refuse)
    window.addEventListener('drop', refuse)
    return () => {
      window.removeEventListener('dragstart', start, true)
      window.removeEventListener('dragend', stop, true)
      window.removeEventListener('dragover', over, true)
      window.removeEventListener('dragleave', leave, true)
      window.removeEventListener('drop', stop, true)
      window.removeEventListener('dragover', refuse)
      window.removeEventListener('drop', refuse)
    }
  }, [])

  return notice
}
