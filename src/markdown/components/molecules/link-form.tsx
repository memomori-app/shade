import { useState } from 'react'
import type { EditorView } from '@codemirror/view'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Popover } from '@memomori-app/shade/core/components/atoms/popover'
import { TextField } from '@memomori-app/shade/core/components/atoms/text-field'
import { nearestScroller } from '@memomori-app/shade/core/utils/nearest-scroller'
import {
  insertLink,
  LINK_FORM_ATTR,
} from '@memomori-app/shade/markdown/lib/codemirror/insert-link'
import { TOOLBAR_ATTR } from '@memomori-app/shade/markdown/lib/codemirror/toolbar-space'

const GAP = 4
const URL_RE = /^https?:\/\/\S+$/

type Place = { x: number; y: number; side: 'top' | 'bottom' }

function placeFor(view: EditorView): Place {
  const { dom } = view
  const bar = (nearestScroller(dom) ?? dom.ownerDocument)
    .querySelector(`[${TOOLBAR_ATTR}] [role="toolbar"]`)
    ?.getBoundingClientRect()
  if (bar) return { x: bar.left, y: bar.top - GAP, side: 'top' }
  const caret = view.coordsAtPos(view.state.selection.main.from)
  const { left, top } = caret ?? dom.getBoundingClientRect()
  return { x: left, y: (caret?.bottom ?? top) + GAP, side: 'bottom' }
}

export function LinkForm({
  view,
  onClose,
}: {
  view: EditorView
  onClose: () => void
}) {
  const [{ x, y, side }] = useState(() => placeFor(view))
  const [selected] = useState(() => {
    const { from, to } = view.state.selection.main
    return view.state.sliceDoc(from, to)
  })
  const isUrl = URL_RE.test(selected)
  const [url, setUrl] = useState(isUrl ? selected : '')
  const [alt, setAlt] = useState(isUrl ? '' : selected)

  return (
    <Popover position={{ x, y }} side={side} label="Link" onClose={onClose}>
      <form
        {...{ [LINK_FORM_ATTR]: '' }}
        className="flex w-xl max-w-[calc(100vw-1rem)] flex-wrap gap-2 p-2"
        onSubmit={(event) => {
          event.preventDefault()
          onClose()
          insertLink(view, url, alt)
        }}
      >
        <div className="min-w-0 grow-2 basis-60">
          <TextField
            aria-label="URL"
            placeholder="Enter a URL"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
        </div>
        <div className="min-w-0 grow basis-32">
          <TextField
            aria-label="Alt"
            placeholder="Alt"
            autoComplete="off"
            value={alt}
            onChange={(event) => setAlt(event.target.value)}
          />
        </div>
        <Button type="submit">Link</Button>
      </form>
    </Popover>
  )
}
