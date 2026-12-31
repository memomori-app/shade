import { useEffect, useState } from 'react'
import { shallow } from '@tanstack/store'
import { DROP_TARGET } from '@memomori-app/shade/file/hooks/use-drop-target'
import {
  carriesFiles,
  dropPointOf,
  elementOf,
  refuseMissedFiles,
  trackOwnDrag,
  type DropPoint,
} from '@memomori-app/shade/core/lib/file-drag'

export type DropNotice = DropPoint & { text: string; blocked: boolean }

function noticeOf(target: EventTarget | null): DropNotice | null {
  const element = elementOf(target)?.closest<HTMLElement>(DROP_TARGET)
  const { dropNotice, dropBlocked } = element?.dataset ?? {}
  const text = dropBlocked ?? dropNotice
  if (!element || text === undefined) return null
  return { ...dropPointOf(element), text, blocked: dropBlocked !== undefined }
}

export function useDropNotice(): DropNotice | null {
  const [notice, setNotice] = useState<DropNotice | null>(null)

  useEffect(() => {
    let entered: EventTarget | null = null
    const ownDrag = trackOwnDrag()

    function stop() {
      entered = null
      setNotice(null)
    }

    function over(event: DragEvent) {
      if (ownDrag.active() || !carriesFiles(event)) return
      entered = event.target
      const next = noticeOf(event.target)
      setNotice((current) => (shallow(current, next) ? current : next))
    }

    function leave(event: DragEvent) {
      if (event.target === entered) stop()
    }

    window.addEventListener('dragend', stop, true)
    window.addEventListener('dragover', over, true)
    window.addEventListener('dragleave', leave, true)
    window.addEventListener('drop', stop, true)
    const stopRefusing = refuseMissedFiles()
    return () => {
      ownDrag.stop()
      window.removeEventListener('dragend', stop, true)
      window.removeEventListener('dragover', over, true)
      window.removeEventListener('dragleave', leave, true)
      window.removeEventListener('drop', stop, true)
      stopRefusing()
    }
  }, [])

  return notice
}
