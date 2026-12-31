import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'

const note = `---
tags: [garden]
---

# Watering plan

- [x] Fill the can
- [ ] Water the fern
`

export default function NoteSource() {
  return (
    <MarkdownEditor
      doc={note}
      label="Watering plan"
      lineNumbers="on"
      folding
      className="h-full pt-4"
    />
  )
}
