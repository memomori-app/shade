import { CsvTable } from '@memomori-app/shade/file/components/organisms/csv-table'

const content = `Print,Year,Museum
The Great Wave,1831,The Met
Fine Wind,1831,British Museum
Rainstorm,1832,Art Institute of Chicago
`

export default function Prints() {
  return (
    <div className="flex h-full flex-col">
      <CsvTable content={content} delimiter="," />
    </div>
  )
}
