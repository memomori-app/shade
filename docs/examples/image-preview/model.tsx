import { ModelPreview } from '@memomori-app/shade/file/components/organisms/model-preview'

const failures = {
  unreadable: {
    title: 'This model can’t be shown.',
    description: 'Download it to open in a 3D app.',
  },
  unavailable: { title: 'The model stopped loading.' },
  lost: { title: 'The model stopped showing.' },
  'no-webgl': { title: 'This browser can’t draw 3D models.' },
}

export default function Model() {
  return (
    <div className="flex h-full w-full flex-col">
      <ModelPreview url="/chair.glb" fileName="chair.glb" failures={failures} />
    </div>
  )
}
