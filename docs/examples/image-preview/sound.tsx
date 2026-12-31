import { AudioPreview } from '@memomori-app/shade/file/components/organisms/audio-preview'

const failures = {
  unplayable: {
    title: 'This browser can’t play this file.',
    description: 'Download it to play in another player.',
  },
  unavailable: { title: 'The file stopped loading.' },
}

export default function Sound() {
  return (
    <div className="w-full max-w-md">
      <AudioPreview url="/chime.wav" failures={failures} embedded />
    </div>
  )
}
