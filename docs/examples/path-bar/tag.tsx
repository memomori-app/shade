import { PathBar } from '@memomori-app/shade/file/components/organisms/path-bar'

const path = [{ label: 'Garden', href: '#garden' }]

export default function TaggedFileBar() {
  return (
    <div className="w-full">
      <PathBar
        path={path}
        file={{ fileName: 'harvest.ipynb', tag: 'Experimental' }}
      />
    </div>
  )
}
