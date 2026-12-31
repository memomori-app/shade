import type { Meta, StoryObj } from '@storybook/react-vite'
import { CodeEditor } from '@memomori-app/shade/code/components/organisms/code-editor'
import { vimKeys } from '@memomori-app/shade/code/lib/codemirror/vim-keys'

const code = `type Plant = { name: string; everyDays: number }

export function due(plants: Plant[], day: number) {
  // Day 0 is the day everything was last watered.
  return plants.filter(({ everyDays }) => day % everyDays === 0)
}
`


const meta = {
  title: 'Organisms/CodeEditor',
  component: CodeEditor,
  args: { fileName: 'due.ts', doc: code, className: 'h-96' },
  argTypes: {
    language: { control: false },
    extensions: { control: false },
    viewRef: { control: false },
  },
} satisfies Meta<typeof CodeEditor>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const LineNumbersAndFolding: Story = {
  args: { lineNumbers: 'on', folding: true },
}
export const Vim: Story = {
  args: { lineNumbers: 'relative', extensions: vimKeys() },
}
export const LongLines: Story = {
  args: {
    fileName: 'notes.txt',
    doc: 'A line that keeps going. '.repeat(20),
  },
}
export const LongLinesWrapped: Story = {
  args: { ...LongLines.args, lineWrapping: true },
}
export const ReadOnly: Story = { args: { readOnly: true } }
export const Empty: Story = { args: { doc: '' } }
