import { CanvasView } from '@memomori-app/shade/file/components/organisms/canvas-view'

const content = JSON.stringify({
  nodes: [
    {
      id: 'kyoto',
      type: 'group',
      label: 'Autumn in Kyoto',
      color: '4',
      x: -40,
      y: -40,
      width: 680,
      height: 380,
    },
    {
      id: 'plan',
      type: 'text',
      text: 'Book the trains, then the inn.',
      x: 0,
      y: 0,
      width: 240,
      height: 100,
    },
    {
      id: 'leaves',
      type: 'text',
      text: 'Leaves peak around 20 November.',
      color: '2',
      x: 360,
      y: 0,
      width: 240,
      height: 100,
    },
    {
      id: 'inn',
      type: 'file',
      file: 'trips/Inn.md',
      x: 0,
      y: 200,
      width: 240,
      height: 100,
    },
    {
      id: 'guide',
      type: 'link',
      url: 'https://jsoncanvas.org',
      x: 760,
      y: 100,
      width: 300,
      height: 100,
    },
  ],
  edges: [
    { id: '1', fromNode: 'plan', toNode: 'leaves', label: 'when' },
    { id: '2', fromNode: 'plan', toNode: 'inn' },
    { id: '3', fromNode: 'kyoto', toNode: 'guide', color: '1' },
  ],
})

export default function Trip() {
  return (
    <div className="flex h-96 w-full">
      <CanvasView
        content={content}
        name="trip.canvas"
        embedded
        renderText={(text) => <p className="px-4 py-3">{text}</p>}
        renderFile={({ file }) => <p className="px-4 py-3">{file}</p>}
      />
    </div>
  )
}
