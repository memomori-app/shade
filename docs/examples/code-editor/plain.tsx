import { CodeEditor } from '@memomori-app/shade/code/components/organisms/code-editor'

const code = `type Plant = { name: string; everyDays: number }

export function due(plants: Plant[], day: number) {
  return plants.filter(({ everyDays }) => day % everyDays === 0)
}
`

export default function PlainCode() {
  return (
    <CodeEditor
      doc={code}
      fileName="due.ts"
      lineNumbers="on"
      folding
      className="h-full pt-4"
    />
  )
}
