import type { Meta, StoryObj } from '@storybook/react-vite'
import { CsvTable } from '@memomori-app/shade/csv/components/organisms/csv-table'
import { useTextEditor } from '@memomori-app/shade/csv/test-fixtures/use-text-editor'

const meta = {
  title: 'Csv/Organisms/CsvTable',
  component: CsvTable,
  decorators: [
    (Story) => (
      <div style={{ height: 480, display: 'flex', flexDirection: 'column' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    delimiter: ',',
    content:
      'Print,Year,Museum,Notes\n"The Great Wave off Kanagawa",1831,"The Met, New York",\nFine Wind; Clear Morning,1831,British Museum,"Also called ""Red Fuji"""\nThunderstorm Beneath the Summit,1831\n',
  },
} satisfies Meta<typeof CsvTable>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Editable: Story = {
  render: function Editable({ content, delimiter }) {
    const { text, editor } = useTextEditor(content)
    return <CsvTable content={text} delimiter={delimiter} editor={editor} />
  },
}

export const Tsv: Story = {
  args: { delimiter: '\t', content: 'Print\tYear\nGreat Wave\t1831\n' },
}

export const ThousandsOfRows: Story = {
  args: {
    delimiter: ',',
    content: [
      'id,label',
      ...Array.from({ length: 5000 }, (_, i) => `${i},row ${i}`),
    ].join('\n'),
  },
}

export const LongCells: Story = {
  args: {
    content: `title,body\n${'a'.repeat(300)},${'word '.repeat(80)}\n`,
  },
}

export const Empty: Story = { args: { content: '' } }
