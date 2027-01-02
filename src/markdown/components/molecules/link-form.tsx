import { useState } from 'react'
import type { EditorView } from '@codemirror/view'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Popover } from '@memomori-app/shade/core/components/atoms/popover'
import { TextField } from '@memomori-app/shade/core/components/atoms/text-field'
import { belowCaret } from '@memomori-app/shade/markdown/lib/codemirror/caret-place'
import {
  insertLink,
  LINK_FORM_ATTR,
  urlToAsk,
} from '@memomori-app/shade/markdown/lib/codemirror/insert-link'
import { linkAt } from '@memomori-app/shade/markdown/lib/codemirror/links'

export function LinkForm({
  view,
  onClose,
}: {
  view: EditorView
  onClose: () => void
}) {
  const [position] = useState(() => belowCaret(view))
  const [editing] = useState(() => !!linkAt(view.state)?.url)
  const [url, setUrl] = useState(() => urlToAsk(view.state))

  return (
    <Popover position={position} side="bottom" label="Link" onClose={onClose}>
      <form
        {...{ [LINK_FORM_ATTR]: '' }}
        className="flex w-xl max-w-[calc(100vw-1rem)] gap-2 p-2"
        onSubmit={(event) => {
          event.preventDefault()
          event.stopPropagation()
          onClose()
          insertLink(view, url)
        }}
      >
        <div className="min-w-0 flex-1">
          <TextField
            aria-label="URL"
            placeholder="Enter a URL"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            value={url}
            onFocus={(event) => event.target.select()}
            onChange={(event) => setUrl(event.target.value)}
          />
        </div>
        <Button type="submit">{editing ? 'Save' : 'Link'}</Button>
      </form>
    </Popover>
  )
}
